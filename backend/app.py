import os
import secrets
from flask import Flask, request, jsonify, make_response
from flask_sqlalchemy import SQLAlchemy
from flask_migrate import Migrate
from flask_jwt_extended import JWTManager, jwt_required, create_access_token, get_jwt_identity, verify_jwt_in_request
from flask_cors import CORS
from werkzeug.security import generate_password_hash, check_password_hash
from datetime import datetime, timedelta
from apscheduler.schedulers.background import BackgroundScheduler
import atexit
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

app = Flask(__name__)

# Auto-generate .env file on first run
def setup_env():
    env_path = '.env'
    if not os.path.exists(env_path):
        secret_key = secrets.token_hex(32)
        admin_username = 'admin'
        admin_password = secrets.token_urlsafe(12)
        
        with open(env_path, 'w') as f:
            f.write(f"SECRET_KEY={secret_key}\n")
            f.write(f"ADMIN_USERNAME={admin_username}\n")
            f.write(f"ADMIN_PASSWORD={admin_password}\n")
            f.write("DATABASE_URL=sqlite:///cryptointel.db\n")
            f.write("JWT_SECRET_KEY={}\n".format(secrets.token_hex(32)))
        
        print(f"\n🔐 Generated admin credentials:")
        print(f"Username: {admin_username}")
        print(f"Password: {admin_password}")
        print(f"Please save these credentials!\n")
        
        # Reload environment variables
        load_dotenv()

setup_env()

# Configuration
app.config['SECRET_KEY'] = os.getenv('SECRET_KEY')
app.config['SQLALCHEMY_DATABASE_URI'] = os.getenv('DATABASE_URL', 'sqlite:///cryptointel.db')
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
app.config['JWT_SECRET_KEY'] = os.getenv('JWT_SECRET_KEY')
app.config['JWT_TOKEN_LOCATION'] = ['cookies']
app.config['JWT_COOKIE_SECURE'] = False  # Set to True in production with HTTPS
app.config['JWT_COOKIE_CSRF_PROTECT'] = False
app.config['JWT_ACCESS_TOKEN_EXPIRES'] = timedelta(hours=24)

# Initialize extensions
db = SQLAlchemy(app)
migrate = Migrate(app, db)
jwt = JWTManager(app)
CORS(app, supports_credentials=True, origins=['http://localhost:3000'])

# Import models and routes
from models import User, Entity, Address, Transaction, ScrapingJob
from scraper import ScraperService
from api_routes import api_bp

# Register blueprints
app.register_blueprint(api_bp, url_prefix='/api')

# Initialize scraper service
scraper_service = ScraperService()

# Background scheduler
scheduler = BackgroundScheduler()
scheduler.start()
atexit.register(lambda: scheduler.shutdown())

@app.route('/login', methods=['POST'])
def login():
    try:
        data = request.get_json()
        username = data.get('username')
        password = data.get('password')
        
        if not username or not password:
            return jsonify({'error': 'Username and password required'}), 400
        
        user = User.query.filter_by(username=username).first()
        
        if user and check_password_hash(user.password_hash, password):
            access_token = create_access_token(identity=username)
            response = make_response(jsonify({'message': 'Login successful', 'user': username}))
            response.set_cookie('access_token_cookie', access_token, httponly=True, secure=False, samesite='Lax')
            return response
        else:
            return jsonify({'error': 'Invalid credentials'}), 401
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/logout', methods=['POST'])
def logout():
    response = make_response(jsonify({'message': 'Logout successful'}))
    response.set_cookie('access_token_cookie', '', expires=0, httponly=True)
    return response

@app.route('/admin/run-scrape', methods=['POST'])
@jwt_required()
def run_scrape():
    try:
        result = scraper_service.run_scraping_job()
        return jsonify({
            'message': 'Scraping job completed', 
            'entities_processed': result.get('entities_processed', 0),
            'addresses_processed': result.get('addresses_processed', 0),
            'execution_time': result.get('execution_time', 0)
        })
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/scraper/status', methods=['GET'])
@jwt_required()
def scraper_status():
    try:
        last_job = ScrapingJob.query.order_by(ScrapingJob.created_at.desc()).first()
        total_jobs = ScrapingJob.query.count()
        successful_jobs = ScrapingJob.query.filter_by(status='completed').count()
        
        return jsonify({
            'is_running': scraper_service.is_running if hasattr(scraper_service, 'is_running') else False,
            'last_run': last_job.created_at.isoformat() if last_job else None,
            'next_run': None,  # Would be calculated based on schedule
            'total_runs': total_jobs,
            'success_rate': round((successful_jobs / total_jobs * 100) if total_jobs > 0 else 0, 1)
        })
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/system/stats', methods=['GET'])
@jwt_required()
def system_stats():
    try:
        import psutil
        import os
        from datetime import datetime
        
        # Get database file size
        db_path = app.config['SQLALCHEMY_DATABASE_URI'].replace('sqlite:///', '')
        db_size = os.path.getsize(db_path) if os.path.exists(db_path) else 0
        db_size_mb = round(db_size / (1024 * 1024), 2)
        
        # Get system stats
        memory = psutil.virtual_memory()
        cpu_percent = psutil.cpu_percent(interval=1)
        
        # Calculate uptime (simplified)
        uptime_seconds = 3600  # Placeholder - would track actual uptime
        uptime_hours = round(uptime_seconds / 3600, 1)
        
        return jsonify({
            'database_size': f'{db_size_mb} MB',
            'uptime': f'{uptime_hours} hours',
            'memory_usage': f'{memory.percent}%',
            'cpu_usage': f'{cpu_percent}%'
        })
    except Exception as e:
        return jsonify({
            'database_size': 'N/A',
            'uptime': 'N/A', 
            'memory_usage': 'N/A',
            'cpu_usage': 'N/A'
        })

@app.route('/admin/schedule', methods=['POST'])
@jwt_required()
def update_schedule():
    try:
        data = request.get_json()
        enabled = data.get('enabled', True)
        interval = data.get('interval', 3600)
        
        # Remove existing job
        try:
            scheduler.remove_job('scraping_job')
        except:
            pass
        
        # Add new job if enabled
        if enabled:
            scheduler.add_job(
                func=scraper_service.run_scraping_job,
                trigger="interval",
                seconds=interval,
                id='scraping_job'
            )
        
        return jsonify({'message': 'Schedule updated successfully'})
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/health', methods=['GET'])
def health():
    return jsonify({'status': 'healthy', 'timestamp': datetime.utcnow().isoformat()})

def create_admin_user():
    """Create admin user if it doesn't exist"""
    admin_username = os.getenv('ADMIN_USERNAME', 'admin')
    admin_password = os.getenv('ADMIN_PASSWORD', 'admin123')
    
    if not User.query.filter_by(username=admin_username).first():
        admin_user = User(
            username=admin_username,
            password_hash=generate_password_hash(admin_password),
            is_admin=True
        )
        db.session.add(admin_user)
        db.session.commit()
        print(f"✅ Admin user created: {admin_username}")

if __name__ == '__main__':
    with app.app_context():
        db.create_all()
        create_admin_user()
        
        # Schedule scraping job to run every hour
        scheduler.add_job(
            func=scraper_service.run_scraping_job,
            trigger="interval",
            hours=1,
            id='scraping_job'
        )
    
    print("🚀 CryptoIntel Backend starting on http://localhost:5000")
    app.run(debug=True, host='0.0.0.0', port=5000)

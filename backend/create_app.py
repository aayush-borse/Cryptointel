"""
Application factory for CryptoIntel Flask application
Supports different configurations for development, testing, and production
"""

import os
from flask import Flask
from flask_sqlalchemy import SQLAlchemy
from flask_migrate import Migrate
from flask_jwt_extended import JWTManager
from flask_cors import CORS
from config import Config, DevelopmentConfig, ProductionConfig, TestingConfig

# Initialize extensions
db = SQLAlchemy()
migrate = Migrate()
jwt = JWTManager()

def create_app(config_name=None):
    """Application factory pattern"""
    app = Flask(__name__)
    
    # Load configuration
    if config_name is None:
        config_name = os.getenv('FLASK_ENV', 'development')
    
    config_map = {
        'development': DevelopmentConfig,
        'production': ProductionConfig,
        'testing': TestingConfig
    }
    
    config_class = config_map.get(config_name, DevelopmentConfig)
    app.config.from_object(config_class)
    
    # Initialize extensions with app
    db.init_app(app)
    migrate.init_app(app, db)
    jwt.init_app(app)
    
    # Configure CORS
    CORS(app, 
         supports_credentials=True,
         origins=app.config.get('CORS_ORIGINS', ['http://localhost:3000']))
    
    # Register blueprints
    from api_routes import api_bp
    app.register_blueprint(api_bp, url_prefix='/api')
    
    # Register error handlers
    register_error_handlers(app)
    
    # Register CLI commands
    register_cli_commands(app)
    
    return app

def register_error_handlers(app):
    """Register custom error handlers"""
    
    @app.errorhandler(404)
    def not_found(error):
        return {'error': 'Resource not found'}, 404
    
    @app.errorhandler(500)
    def internal_error(error):
        return {'error': 'Internal server error'}, 500
    
    @app.errorhandler(401)
    def unauthorized(error):
        return {'error': 'Unauthorized access'}, 401
    
    @app.errorhandler(403)
    def forbidden(error):
        return {'error': 'Access forbidden'}, 403

def register_cli_commands(app):
    """Register custom CLI commands"""
    
    @app.cli.command()
    def init_db():
        """Initialize the database"""
        db.create_all()
        print("Database initialized successfully")
    
    @app.cli.command()
    def create_admin():
        """Create admin user"""
        from models import User
        from werkzeug.security import generate_password_hash
        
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
            print(f"Admin user '{admin_username}' created successfully")
        else:
            print(f"Admin user '{admin_username}' already exists")
    
    @app.cli.command()
    def run_scraper():
        """Run scraping job manually"""
        from scraper import ScraperService
        scraper = ScraperService()
        result = scraper.run_scraping_job()
        print(f"Scraping completed: {result}")

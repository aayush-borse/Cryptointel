#!/usr/bin/env python3
"""
CryptoIntel Application Runner
Production-ready Flask application with auto-configuration
"""

import os
import sys
import secrets
import string
from pathlib import Path

def generate_secret_key():
    """Generate a secure random secret key"""
    alphabet = string.ascii_letters + string.digits + "!@#$%^&*"
    return ''.join(secrets.choice(alphabet) for _ in range(64))

def generate_admin_credentials():
    """Generate secure admin credentials"""
    username = "admin"
    # Generate a secure password
    password = ''.join(secrets.choice(string.ascii_letters + string.digits) for _ in range(16))
    return username, password

def setup_environment():
    """Setup environment variables and configuration"""
    env_file = Path('.env')
    
    if not env_file.exists():
        print("🔧 Setting up environment configuration...")
        
        # Generate secure credentials
        secret_key = generate_secret_key()
        admin_username, admin_password = generate_admin_credentials()
        
        # Create .env file
        env_content = f"""# CryptoIntel Configuration
# Auto-generated on first run - DO NOT COMMIT TO VERSION CONTROL

# Flask Configuration
SECRET_KEY={secret_key}
FLASK_ENV=production
DATABASE_URL=sqlite:///cryptointel.db

# Admin Credentials
ADMIN_USERNAME={admin_username}
ADMIN_PASSWORD={admin_password}

# Security Settings
JWT_SECRET_KEY={generate_secret_key()}
JWT_ACCESS_TOKEN_EXPIRES=3600

# Scraper Configuration
SCRAPER_ENABLED=true
SCRAPER_INTERVAL=3600
SCRAPER_MAX_ENTITIES=1000

# CORS Settings (for development)
CORS_ORIGINS=http://localhost:3000,http://127.0.0.1:3000
"""
        
        with open(env_file, 'w') as f:
            f.write(env_content)
        
        print(f"✅ Environment configured successfully!")
        print(f"📋 Admin Credentials:")
        print(f"   Username: {admin_username}")
        print(f"   Password: {admin_password}")
        print(f"⚠️  Please save these credentials securely!")
        print(f"🔒 Configuration saved to .env file")
        print()

def main():
    """Main application runner"""
    print("🚀 Starting CryptoIntel Application...")
    print("=" * 50)
    
    # Setup environment
    setup_environment()
    
    # Add backend to Python path
    backend_path = Path(__file__).parent / 'backend'
    sys.path.insert(0, str(backend_path))
    
    try:
        from app import create_app
        
        # Create Flask application
        app = create_app()
        
        # Get configuration
        host = os.getenv('FLASK_HOST', '127.0.0.1')
        port = int(os.getenv('FLASK_PORT', 5000))
        debug = os.getenv('FLASK_ENV') == 'development'
        
        print(f"🌐 Server starting on http://{host}:{port}")
        print(f"📊 Dashboard will be available after frontend setup")
        print(f"🔧 Debug mode: {'ON' if debug else 'OFF'}")
        print("=" * 50)
        
        # Run the application
        app.run(
            host=host,
            port=port,
            debug=debug,
            threaded=True
        )
        
    except ImportError as e:
        print(f"❌ Failed to import Flask application: {e}")
        print("💡 Make sure you've installed the requirements:")
        print("   pip install -r requirements.txt")
        sys.exit(1)
    except Exception as e:
        print(f"❌ Failed to start application: {e}")
        sys.exit(1)

if __name__ == '__main__':
    main()

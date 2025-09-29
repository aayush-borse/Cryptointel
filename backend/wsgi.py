"""
WSGI entry point for production deployment
Use with gunicorn: gunicorn --bind 0.0.0.0:5000 wsgi:application
"""

import os
import sys
from pathlib import Path

# Add the backend directory to Python path
backend_dir = Path(__file__).parent
sys.path.insert(0, str(backend_dir))

from app import create_app

# Create the Flask application
application = create_app()

if __name__ == "__main__":
    application.run()

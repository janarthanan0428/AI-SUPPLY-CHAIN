import os
from datetime import timedelta

class Config:
    # Security
    SECRET_KEY = os.environ.get('SECRET_KEY') or 'dev-key-change-in-production'
    
    # Database
    SQLALCHEMY_DATABASE_URI = os.environ.get('DATABASE_URL') or 'sqlite:///supplychain.db'
    SQLALCHEMY_TRACK_MODIFICATIONS = False
    
    # Session
    PERMANENT_SESSION_LIFETIME = timedelta(hours=24)
    
    # Uploads
    MAX_CONTENT_LENGTH = 16 * 1024 * 1024  # 16MB max file size
    UPLOAD_FOLDER = 'static/uploads/'
    
    # AI Model paths
    MODEL_PATH = 'models/'
    
    # App settings
    ITEMS_PER_PAGE = 20
    DEBUG = os.environ.get('FLASK_DEBUG', 'False').lower() == 'true'
    
    # API Keys (store in environment variables in production)
    MAPS_API_KEY = os.environ.get('MAPS_API_KEY', '')
    WEATHER_API_KEY = os.environ.get('WEATHER_API_KEY', '')
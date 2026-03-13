from flask_sqlalchemy import SQLAlchemy
from flask_login import UserMixin
from datetime import datetime

db = SQLAlchemy()

# Import models
# Import needs to be inside or after db definition
# We import here to ensure they are registered with SQLAlchemy
from modules.models import (
    User, Product, DemandForecast, InventoryTransaction, 
    DisruptionAlert, Supplier, Order, OrderItem, Warehouse
)

def init_db(app):
    db.init_app(app)
    with app.app_context():
        db.create_all()
        
        # Create admin user if not exists
        from werkzeug.security import generate_password_hash
        try:
            admin = User.query.filter_by(username='admin').first()
            if not admin:
                admin = User(
                    username='admin',
                    email='admin@supplychain.ai',
                    password_hash=generate_password_hash('admin123'),
                    role='admin'
                )
                db.session.add(admin)
                db.session.commit()
        except Exception as e:
            print(f"Error initializing DB: {e}")

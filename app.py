from flask import Flask, render_template, request, jsonify, redirect, url_for, flash
from flask_login import LoginManager, login_user, logout_user, login_required, current_user
from flask_sqlalchemy import SQLAlchemy
from datetime import datetime, timedelta
import json
import pandas as pd
import numpy as np
from modules.database import init_db
from modules.auth import auth_bp, User
from modules.forecasting import predict_demand
from modules.inventory_opt import optimize_inventory
from modules.disruption_detection import detect_disruptions
from modules.visualization import generate_chart_data
# Import new management modules
from modules.order_management import get_orders, get_order_stats, create_order
from modules.warehouse_mgmt import get_warehouse_status, get_inventory_metrics
from modules.cost_analysis import get_cost_breakdown, get_monthly_trends, get_savings_opportunities
from modules.customer_mgmt import get_customers, get_customer_segments
import config

app = Flask(__name__)
app.config.from_object(config.Config)

# Initialize extensions
login_manager = LoginManager(app)
login_manager.login_view = 'auth.login'

# Register blueprints
app.register_blueprint(auth_bp)

# Initialize database
init_db(app)

@login_manager.user_loader
def load_user(user_id):
    return User.query.get(int(user_id))

# ========== Routes ==========

@app.route('/')
def index():
    """Landing page"""
    return render_template('index.html')

@app.route('/dashboard')
@login_required
def dashboard():
    """Main dashboard"""
    # Sample data for demonstration (Simulated Live Metrics)
    metrics = {
        'inventory_turnover': round(np.random.uniform(4.0, 4.5), 1),
        'forecast_accuracy': round(np.random.uniform(85.0, 95.0), 1),
        'on_time_delivery': round(np.random.uniform(92.0, 98.0), 1),
        'cost_reduction': round(np.random.uniform(14.0, 18.0), 1)
    }
    
    # Generate sample disruption alerts
    alerts = detect_disruptions()
    
    # Generate chart data
    demand_chart = generate_chart_data('demand')
    inventory_chart = generate_chart_data('inventory')
    
    return render_template('dashboard.html', 
                         metrics=metrics, 
                         alerts=alerts,
                         demand_chart=demand_chart,
                         inventory_chart=inventory_chart)

@app.route('/forecasting', methods=['GET', 'POST'])
@login_required
def forecasting():
    """Demand forecasting page"""
    if request.method == 'POST':
        try:
            data = request.json
            product_id = data.get('product_id')
            # Ensure period is an integer
            try:
                time_period = int(data.get('period', 30))
            except (ValueError, TypeError):
                time_period = 30
            
            # Get AI predictions
            predictions = predict_demand(product_id, time_period)
            return jsonify(predictions)
        except Exception as e:
            return jsonify({'error': str(e)}), 500
    
    return render_template('forecasting.html')

@app.route('/inventory', methods=['GET', 'POST'])
@login_required
def inventory():
    """Inventory optimization page"""
    if request.method == 'POST':
        data = request.json
        optimization_results = optimize_inventory(data)
        return jsonify(optimization_results)
    
    return render_template('inventory.html')

@app.route('/suppliers')
@login_required
def suppliers():
    """Supplier management page"""
    return render_template('suppliers.html')

@app.route('/distribution')
@login_required
def distribution():
    """Logistics optimization page"""
    return render_template('distribution.html')

@app.route('/orders')
@login_required
def orders():
    """Order management page"""
    orders_list = get_orders()
    stats = get_order_stats()
    return render_template('orders.html', orders=orders_list, stats=stats)

@app.route('/warehouse')
@login_required
def warehouse():
    """Warehouse management page"""
    zones = get_warehouse_status()
    metrics = get_inventory_metrics()
    return render_template('warehouse.html', zones=zones, metrics=metrics)

@app.route('/cost-analysis')
@login_required
def cost_analysis():
    """Cost analysis page"""
    breakdown = get_cost_breakdown()
    trends = get_monthly_trends()
    opportunities = get_savings_opportunities()
    return render_template('cost_analysis.html', breakdown=breakdown, trends=trends, opportunities=opportunities)

@app.route('/customers')
@login_required
def customers():
    """Customer management page"""
    customer_list = get_customers()
    segments = get_customer_segments()
    return render_template('customers.html', customers=customer_list, segments=segments)

@app.route('/alerts')
@login_required
def alerts():
    """Disruption alerts page"""
    alerts = detect_disruptions()
    return render_template('alerts.html', alerts=alerts)

@app.route('/reports')
@login_required
def reports():
    """Analytics reports page"""
    return render_template('reports.html')

@app.route('/api/demand-data')
@login_required
def get_demand_data():
    """API endpoint for demand data"""
    # In production, fetch from database
    dates = pd.date_range(start='2024-01-01', periods=30, freq='D')
    actual = np.random.randint(100, 500, 30)
    predicted = actual * np.random.uniform(0.9, 1.1, 30)
    
    data = {
        'dates': dates.strftime('%Y-%m-%d').tolist(),
        'actual': actual.tolist(),
        'predicted': predicted.tolist()
    }
    
    return jsonify(data)

@app.route('/api/inventory-data')
@login_required
def get_inventory_data():
    """API endpoint for inventory data"""
    products = ['Product A', 'Product B', 'Product C', 'Product D', 'Product E']
    current = np.random.randint(50, 300, 5)
    optimal = current * np.random.uniform(0.8, 1.2, 5)
    
    data = {
        'products': products,
        'current': current.tolist(),
        'optimal': optimal.tolist()
    }
    
    return jsonify(data)

@app.route('/api/supply-chain-flow')
def get_supply_chain_flow():
    """API for supply chain flow visualization"""
    nodes = [
        {'id': 'Suppliers', 'group': 1, 'level': 1},
        {'id': 'Manufacturer', 'group': 2, 'level': 2},
        {'id': 'Distribution', 'group': 3, 'level': 3},
        {'id': 'Retailer', 'group': 4, 'level': 4},
        {'id': 'Customers', 'group': 5, 'level': 5}
    ]
    
    links = [
        {'source': 'Suppliers', 'target': 'Manufacturer', 'value': 100},
        {'source': 'Manufacturer', 'target': 'Distribution', 'value': 80},
        {'source': 'Distribution', 'target': 'Retailer', 'value': 70},
        {'source': 'Retailer', 'target': 'Customers', 'value': 60}
    ]
    
    return jsonify({'nodes': nodes, 'links': links})

if __name__ == '__main__':
    app.run(debug=True, host='0.0.0.0', port=5000)
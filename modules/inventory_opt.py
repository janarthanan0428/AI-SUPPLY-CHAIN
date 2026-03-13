import numpy as np
import pandas as pd
from scipy import optimize
from datetime import datetime, timedelta

def calculate_eoq(demand_rate, ordering_cost, holding_cost):
    """Calculate Economic Order Quantity"""
    if holding_cost <= 0:
        return 0
    eoq = np.sqrt((2 * demand_rate * ordering_cost) / holding_cost)
    return int(np.ceil(eoq))

def calculate_rop(demand_during_lead_time, service_level=0.95):
    """Calculate Reorder Point"""
    z_score = 1.96  # For 95% service level
    safety_stock = z_score * np.std(demand_during_lead_time) if len(demand_during_lead_time) > 1 else 0
    avg_demand = np.mean(demand_during_lead_time)
    rop = avg_demand + safety_stock
    return int(np.ceil(rop))

def optimize_inventory_levels(products_data, constraints):
    """Optimize inventory levels using linear programming"""
    n_products = len(products_data)
    
    # Objective: Minimize total cost = holding cost + ordering cost + stockout cost
    c = []  # Coefficients for objective function
    
    for product in products_data:
        # Holding cost per unit
        c.append(product['holding_cost'])
        # Ordering cost (simplified)
        c.append(product['ordering_cost'] / 100)
    
    # Constraints
    A = []
    b = []
    
    # Warehouse space constraint
    space_constraint = [product['unit_volume'] for product in products_data]
    space_constraint.extend([0] * n_products)  # For ordering variables
    A.append(space_constraint)
    b.append(constraints.get('max_space', 1000))
    
    # Budget constraint
    budget_constraint = [product['unit_cost'] for product in products_data]
    budget_constraint.extend([0] * n_products)
    A.append(budget_constraint)
    b.append(constraints.get('max_budget', 10000))
    
    # Bounds
    bounds = []
    for product in products_data:
        # Inventory level bounds
        bounds.append((product['min_stock'], product['max_stock']))
        # Order quantity bounds
        bounds.append((0, product['max_order_qty']))
    
    # Solve linear programming problem
    result = optimize.linprog(c, A_ub=A, b_ub=b, bounds=bounds, method='highs')
    
    if result.success:
        return result.x.tolist()
    else:
        # Fallback: Use EOQ model
        return fallback_optimization(products_data)

def fallback_optimization(products_data):
    """Fallback optimization using EOQ"""
    optimized_levels = []
    
    for product in products_data:
        eoq = calculate_eoq(
            product['avg_demand'],
            product['ordering_cost'],
            product['holding_cost']
        )
        
        rop = calculate_rop(product['lead_time_demand'])
        
        optimized_levels.append({
            'product_id': product['id'],
            'optimal_order_quantity': eoq,
            'reorder_point': rop,
            'safety_stock': max(0, rop - product['avg_demand'] * product['lead_time']),
            'max_inventory': int(eoq + rop),
            'service_level': 0.95
        })
    
    return optimized_levels

def calculate_inventory_metrics(inventory_data):
    """Calculate key inventory metrics"""
    metrics = {
        'turnover_ratio': 0,
        'days_of_inventory': 0,
        'stockout_rate': 0,
        'carrying_cost': 0,
        'service_level': 0
    }
    
    if not inventory_data:
        return metrics
    
    total_cost_of_goods_sold = sum(item.get('cogs', 0) for item in inventory_data)
    avg_inventory_value = sum(item.get('inventory_value', 0) for item in inventory_data) / len(inventory_data)
    
    if avg_inventory_value > 0:
        metrics['turnover_ratio'] = total_cost_of_goods_sold / avg_inventory_value
        metrics['days_of_inventory'] = 365 / metrics['turnover_ratio'] if metrics['turnover_ratio'] > 0 else 0
    
    # Calculate stockout rate
    total_periods = sum(item.get('total_periods', 1) for item in inventory_data)
    stockout_periods = sum(item.get('stockout_periods', 0) for item in inventory_data)
    metrics['stockout_rate'] = (stockout_periods / total_periods) * 100 if total_periods > 0 else 0
    metrics['service_level'] = 100 - metrics['stockout_rate']
    
    # Calculate carrying costs
    metrics['carrying_cost'] = avg_inventory_value * 0.25  # Assuming 25% carrying cost
    
    return metrics

def optimize_inventory(data):
    """Main function to optimize inventory"""
    # Extract parameters
    products = data.get('products', [])
    constraints = data.get('constraints', {})
    
    # If no products provided, use sample data
    if not products:
        products = generate_sample_products()
    
    # Optimize inventory levels
    optimized_levels = optimize_inventory_levels(products, constraints)
    
    # Calculate metrics
    metrics = calculate_inventory_metrics(products)
    
    return {
        'optimized_levels': optimized_levels,
        'metrics': metrics,
        'timestamp': datetime.now().isoformat(),
        'recommendations': generate_recommendations(optimized_levels, metrics)
    }

def generate_sample_products():
    """Generate sample product data for demonstration"""
    products = []
    
    for i in range(5):
        product = {
            'id': i + 1,
            'name': f'Product {chr(65 + i)}',  # A, B, C, D, E
            'avg_demand': np.random.randint(50, 200),
            'holding_cost': np.random.uniform(0.5, 2.0),
            'ordering_cost': np.random.randint(50, 200),
            'unit_cost': np.random.randint(20, 100),
            'unit_volume': np.random.uniform(0.1, 1.0),
            'min_stock': np.random.randint(10, 50),
            'max_stock': np.random.randint(200, 1000),
            'max_order_qty': np.random.randint(100, 500),
            'lead_time': np.random.randint(3, 14),
            'lead_time_demand': np.random.randint(10, 100, 7).tolist()
        }
        products.append(product)
    
    return products

def generate_recommendations(optimized_levels, metrics):
    """Generate actionable recommendations"""
    recommendations = []
    
    # Turnover ratio recommendation
    if metrics['turnover_ratio'] < 4:
        recommendations.append({
            'type': 'improvement',
            'title': 'Increase Inventory Turnover',
            'description': f'Current turnover ratio is {metrics["turnover_ratio"]:.1f}. Aim for 4-6 for manufacturing.',
            'action': 'Review slow-moving items and consider promotions or bundle deals.'
        })
    
    # Service level recommendation
    if metrics['service_level'] < 95:
        recommendations.append({
            'type': 'warning',
            'title': 'Improve Service Level',
            'description': f'Service level is {metrics["service_level"]:.1f}%. Target should be 95% or higher.',
            'action': 'Increase safety stock for high-demand items.'
        })
    
    # Carrying cost recommendation
    if metrics['carrying_cost'] > 10000:  # Example threshold
        recommendations.append({
            'type': 'cost_saving',
            'title': 'Reduce Carrying Costs',
            'description': f'Monthly carrying cost is ${metrics["carrying_cost"]:.0f}.',
            'action': 'Implement just-in-time inventory for non-critical items.'
        })
    
    # General recommendations
    recommendations.extend([
        {
            'type': 'optimization',
            'title': 'Implement ABC Analysis',
            'description': 'Classify inventory into A (high-value), B (medium-value), C (low-value) categories.',
            'action': 'Focus optimization efforts on A items (20% of items, 80% of value).'
        },
        {
            'type': 'technology',
            'title': 'Automate Reordering',
            'description': 'Set up automated reorder triggers based on optimized reorder points.',
            'action': 'Configure system to auto-generate POs when stock reaches reorder point.'
        }
    ])
    
    return recommendations
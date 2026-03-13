import pandas as pd
import numpy as np
from datetime import datetime, timedelta

def get_orders(filters=None):
    """Fetch order list (Simulated Database)"""
    # Simulate database of orders
    orders = []
    statuses = ['Processing', 'Shipped', 'Delivered', 'Pending']
    
    for i in range(1, 21):
        date = datetime.now() - timedelta(days=np.random.randint(0, 30))
        orders.append({
            'id': f'ORD-{2024000+i}',
            'customer': f'Customer {chr(65 + i%5)}',
            'amount': np.random.randint(5000, 50000),
            'status': np.random.choice(statuses),
            'date': date.strftime('%Y-%m-%d'),
            'items': np.random.randint(1, 10)
        })
    
    return sorted(orders, key=lambda x: x['date'], reverse=True)

def get_order_stats():
    """Calculate order statistics"""
    orders = get_orders()
    df = pd.DataFrame(orders)
    
    return {
        'total_orders': len(orders),
        'total_revenue': int(df['amount'].sum()),
        'pending_orders': len(df[df['status'] == 'Pending']),
        'processing_orders': len(df[df['status'] == 'Processing']),
        'completed_orders': len(df[df['status'] == 'Delivered'])
    }

def create_order(data):
    """Simulate creating an order"""
    return {
        'status': 'success',
        'order_id': f'ORD-{np.random.randint(2024100, 2025000)}',
        'message': 'Order created successfully'
    }

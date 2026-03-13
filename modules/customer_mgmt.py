import numpy as np

def get_customers():
    """Get customer list"""
    customers = []
    segments = ['Corporate', 'Retail', 'Wholesale']
    
    for i in range(1, 11):
        customers.append({
            'id': i,
            'name': f'Client Enterprise {chr(64+i)}',
            'email': f'contact@client{chr(64+i)}.com',
            'segment': np.random.choice(segments),
            'total_orders': np.random.randint(5, 100),
            'ltv': np.random.randint(50000, 500000),  # Lifetime Value
            'satisfaction': np.random.randint(70, 100)
        })
    return customers

def get_customer_segments():
    """Get segmentation data for charts"""
    return {
        'labels': ['Corporate', 'Retail', 'Wholesale'],
        'values': [45, 30, 25]  # Percentage
    }

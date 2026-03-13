import pandas as pd
import numpy as np
from datetime import datetime, timedelta

def get_cost_breakdown():
    """Get cost analysis breakdown"""
    categories = ['Procurement', 'Transportation', 'Warehousing', 'Manufacturing', 'Overhead']
    costs = np.random.randint(50000, 200000, len(categories))
    
    return {
        'labels': categories,
        'values': costs.tolist(),
        'total': int(costs.sum())
    }

def get_monthly_trends():
    """Get 6-month cost trend"""
    months = []
    values = []
    
    current_date = datetime.now()
    for i in range(5, -1, -1):
        date = current_date - timedelta(days=i*30)
        months.append(date.strftime('%b'))
        values.append(np.random.randint(400000, 600000))
        
    return {
        'labels': months,
        'values': values
    }

def get_savings_opportunities():
    """AI-detected savings"""
    return [
        {'area': 'Logistics', 'description': 'Optimizing route efficiency for Region North', 'potential_saving': 15000, 'difficulty': 'Medium'},
        {'area': 'Procurement', 'description': 'Bulk purchase discount for Raw Material X', 'potential_saving': 25000, 'difficulty': 'Low'},
        {'area': 'Inventory', 'description': 'Reduce holding cost for slow-moving items', 'potential_saving': 8000, 'difficulty': 'High'}
    ]

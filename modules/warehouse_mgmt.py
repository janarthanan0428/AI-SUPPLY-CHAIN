import numpy as np

def get_warehouse_status():
    """Get warehouse zone status"""
    zones = [
        {'id': 'A', 'name': 'Receiving', 'capacity': 1000, 'used': 450, 'temp': 24},
        {'id': 'B', 'name': 'Bulk Storage', 'capacity': 5000, 'used': 4200, 'temp': 22},
        {'id': 'C', 'name': 'Cold Storage', 'capacity': 2000, 'used': 1800, 'temp': 4},
        {'id': 'D', 'name': 'Picking', 'capacity': 1500, 'used': 600, 'temp': 23},
        {'id': 'E', 'name': 'Packing', 'capacity': 1000, 'used': 300, 'temp': 24}
    ]
    
    for zone in zones:
        zone['utilization'] = int((zone['used'] / zone['capacity']) * 100)
        zone['status'] = 'Critical' if zone['utilization'] > 90 else 'Warning' if zone['utilization'] > 75 else 'Normal'
        
    return zones

def get_inventory_metrics():
    """Get warehouse inventory metrics"""
    return {
        'total_items': 7350,
        'turnover_rate': 4.5,
        'accuracy': 99.2,
        'stockout_risk_items': 12
    }

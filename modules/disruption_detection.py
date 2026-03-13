import numpy as np
import pandas as pd
from datetime import datetime, timedelta
from sklearn.ensemble import IsolationForest
from sklearn.preprocessing import StandardScaler
from modules.database import db, DisruptionAlert, Product, Supplier, InventoryTransaction
import joblib
import requests
import json

class DisruptionDetector:
    def __init__(self):
        self.anomaly_detector = IsolationForest(contamination=0.1, random_state=42)
        self.scaler = StandardScaler()
        self.weather_api_key = None
        self.map_api_key = None
        
    def detect_all_disruptions(self):
        """Detect all types of disruptions"""
        all_alerts = []
        
        # Run all detection methods
        all_alerts.extend(self.detect_supplier_disruptions())
        all_alerts.extend(self.detect_demand_anomalies())
        all_alerts.extend(self.detect_inventory_issues())
        all_alerts.extend(self.detect_logistics_issues())
        all_alerts.extend(self.detect_production_issues())
        
        # Save alerts to database
        for alert_data in all_alerts:
            alert = DisruptionAlert(
                alert_type=alert_data['type'],
                severity=alert_data['severity'],
                description=alert_data['description'],
                affected_entities=alert_data.get('affected_entities', ''),
                expected_impact=alert_data.get('expected_impact', ''),
                suggested_action=alert_data.get('suggested_action', ''),
                detected_at=datetime.utcnow()
            )
            db.session.add(alert)
        
        db.session.commit()
        
        # If no alerts found, return sample alerts for demonstration
        if not all_alerts:
            all_alerts = [
                {
                   'type': 'supplier',
                   'severity': 'critical',
                   'description': 'Critical Supplier Delay - SteelWorks Ltd.',
                   'affected_entities': 'Production Line 2',
                   'expected_impact': 'Production Line 2 may face stoppage in 48 hours.',
                   'suggested_action': 'Activate backup supplier, expedite air freight',
                   'time': '10 minutes ago'
                },
                {
                   'type': 'inventory',
                   'severity': 'high',
                   'description': 'Inventory Stockout Risk - Product B',
                   'affected_entities': 'Warehouse A',
                   'expected_impact': 'Stockout in 3 days',
                   'suggested_action': 'Initiate emergency reorder',
                   'time': '45 minutes ago'
                },
                {
                   'type': 'logistics',
                   'severity': 'medium',
                   'description': 'Shipping Delay - Route 4',
                   'affected_entities': 'Shipment #4021',
                   'expected_impact': '2 day delay in delivery',
                   'suggested_action': 'Notify customer',
                   'time': '2 hours ago'
                }
            ]

        return all_alerts
    
    def detect_supplier_disruptions(self):
        """Detect supplier-related disruptions"""
        alerts = []
        
        try:
            # Get supplier performance data
            suppliers = Supplier.query.all()
            
            for supplier in suppliers:
                # Analyze delivery performance
                if supplier.avg_lead_time > 14:  # More than 2 weeks
                    alerts.append({
                        'type': 'supplier',
                        'severity': 'high',
                        'description': f'Supplier {supplier.name} has high average lead time: {supplier.avg_lead_time} days',
                        'affected_entities': supplier.name,
                        'expected_impact': 'Production delays up to 2 weeks',
                        'suggested_action': 'Contact supplier, activate backup suppliers'
                    })
                
                # Check reliability score
                if supplier.reliability_score < 70:
                    alerts.append({
                        'type': 'supplier',
                        'severity': 'medium',
                        'description': f'Supplier {supplier.name} has low reliability score: {supplier.reliability_score}',
                        'affected_entities': supplier.name,
                        'expected_impact': 'Unreliable deliveries',
                        'suggested_action': 'Review supplier contract, consider alternatives'
                    })
            
            # Detect late deliveries pattern
            late_delivery_rate = self._calculate_late_delivery_rate()
            if late_delivery_rate > 0.25:  # 25% late deliveries
                alerts.append({
                    'type': 'supplier_delivery',
                    'severity': 'critical',
                    'description': f'High late delivery rate: {late_delivery_rate*100:.1f}% of deliveries are late',
                    'affected_entities': 'Multiple suppliers',
                    'expected_impact': 'Production line disruptions',
                    'suggested_action': 'Expedite critical shipments, use air freight'
                })
                
        except Exception as e:
            print(f"Error detecting supplier disruptions: {e}")
            
        return alerts
    
    def detect_demand_anomalies(self):
        """Detect unusual demand patterns"""
        alerts = []
        
        try:
            products = Product.query.all()
            
            for product in products:
                # Get recent transactions
                recent_transactions = InventoryTransaction.query.filter_by(
                    product_id=product.id
                ).filter(
                    InventoryTransaction.transaction_date >= datetime.utcnow() - timedelta(days=30)
                ).all()
                
                if len(recent_transactions) < 5:
                    continue
                
                # Calculate demand pattern
                sales = [t.quantity for t in recent_transactions if t.transaction_type == 'sale']
                
                if len(sales) > 0:
                    avg_sales = np.mean(sales)
                    std_sales = np.std(sales)
                    recent_sales = sales[-3:] if len(sales) >= 3 else sales
                    recent_avg = np.mean(recent_sales)
                    
                    # Detect spike (more than 2 standard deviations)
                    if recent_avg > avg_sales + 2 * std_sales:
                        alerts.append({
                            'type': 'demand_spike',
                            'severity': 'medium',
                            'description': f'Demand spike detected for {product.name}: {recent_avg:.0f} vs avg {avg_sales:.0f}',
                            'affected_entities': product.name,
                            'expected_impact': 'Potential stockout in 3-5 days',
                            'suggested_action': 'Increase production, allocate additional stock'
                        })
                    
                    # Detect drop (less than 2 standard deviations)
                    elif recent_avg < avg_sales - 2 * std_sales:
                        alerts.append({
                            'type': 'demand_drop',
                            'severity': 'low',
                            'description': f'Demand drop detected for {product.name}: {recent_avg:.0f} vs avg {avg_sales:.0f}',
                            'affected_entities': product.name,
                            'expected_impact': 'Excess inventory buildup',
                            'suggested_action': 'Review marketing, consider promotions'
                        })
                        
        except Exception as e:
            print(f"Error detecting demand anomalies: {e}")
            
        return alerts
    
    def detect_inventory_issues(self):
        """Detect inventory problems"""
        alerts = []
        
        try:
            products = Product.query.all()
            critical_items = []
            low_stock_items = []
            overstock_items = []
            
            for product in products:
                # Check stock levels
                stock_ratio = product.current_stock / product.max_stock if product.max_stock > 0 else 0
                
                if product.current_stock <= product.min_stock:
                    critical_items.append(product.name)
                elif stock_ratio < 0.2:  # Less than 20% of max stock
                    low_stock_items.append(product.name)
                elif stock_ratio > 0.9:  # More than 90% of max stock
                    overstock_items.append(product.name)
            
            # Generate alerts
            if critical_items:
                alerts.append({
                    'type': 'inventory_critical',
                    'severity': 'critical',
                    'description': f'Critical stock level for: {", ".join(critical_items[:3])}',
                    'affected_entities': ', '.join(critical_items),
                    'expected_impact': 'Immediate production stoppage',
                    'suggested_action': 'Emergency procurement, production prioritization'
                })
            
            if low_stock_items:
                alerts.append({
                    'type': 'inventory_low',
                    'severity': 'medium',
                    'description': f'Low stock for: {", ".join(low_stock_items[:5])}',
                    'affected_entities': ', '.join(low_stock_items),
                    'expected_impact': 'Potential stockouts',
                    'suggested_action': 'Reorder immediately, adjust safety stock'
                })
            
            if overstock_items:
                alerts.append({
                    'type': 'inventory_overstock',
                    'severity': 'low',
                    'description': f'Overstock for: {", ".join(overstock_items[:5])}',
                    'affected_entities': ', '.join(overstock_items),
                    'expected_impact': 'Increased holding costs',
                    'suggested_action': 'Run promotions, consider discounting'
                })
                
        except Exception as e:
            print(f"Error detecting inventory issues: {e}")
            
        return alerts
    
    def detect_logistics_issues(self):
        """Detect logistics and transportation problems"""
        alerts = []
        
        try:
            # Simulate weather disruption detection
            weather_disruption = self._check_weather_disruptions()
            if weather_disruption:
                alerts.append({
                    'type': 'weather',
                    'severity': 'high' if 'heavy' in weather_disruption.lower() else 'medium',
                    'description': f'Weather alert: {weather_disruption}',
                    'affected_entities': 'Northern distribution routes',
                    'expected_impact': 'Delivery delays of 1-3 days',
                    'suggested_action': 'Reroute shipments, update delivery estimates'
                })
            
            # Simulate traffic/route issues
            if np.random.random() > 0.7:
                alerts.append({
                    'type': 'traffic',
                    'severity': 'medium',
                    'description': 'Major highway closure detected on primary distribution route',
                    'affected_entities': 'Route NH-48, Delhi-Mumbai corridor',
                    'expected_impact': 'Extended delivery times by 6-8 hours',
                    'suggested_action': 'Use alternate routes, adjust delivery schedules'
                })
            
            # Fuel price spike detection
            fuel_price_change = self._check_fuel_prices()
            if fuel_price_change > 0.1:  # 10% increase
                alerts.append({
                    'type': 'fuel_price',
                    'severity': 'medium',
                    'description': f'Fuel price increased by {fuel_price_change*100:.1f}%',
                    'affected_entities': 'All transportation',
                    'expected_impact': 'Increased logistics costs',
                    'suggested_action': 'Optimize routes, consider fuel surcharge'
                })
                
        except Exception as e:
            print(f"Error detecting logistics issues: {e}")
            
        return alerts
    
    def detect_production_issues(self):
        """Detect production line problems"""
        alerts = []
        
        try:
            # Simulate machine breakdown detection
            if np.random.random() > 0.8:
                alerts.append({
                    'type': 'production',
                    'severity': 'critical',
                    'description': 'Assembly line machine failure detected',
                    'affected_entities': 'Production Line 3',
                    'expected_impact': '30% reduction in production capacity',
                    'suggested_action': 'Activate maintenance team, shift production to Line 2'
                })
            
            # Quality control issues
            quality_issues = self._check_quality_metrics()
            if quality_issues > 0.05:  # More than 5% defect rate
                alerts.append({
                    'type': 'quality',
                    'severity': 'high',
                    'description': f'High defect rate detected: {quality_issues*100:.1f}%',
                    'affected_entities': 'Finished goods inventory',
                    'expected_impact': 'Customer returns, reputation damage',
                    'suggested_action': 'Stop production, quality audit, retrain staff'
                })
                
        except Exception as e:
            print(f"Error detecting production issues: {e}")
            
        return alerts
    
    def _calculate_late_delivery_rate(self):
        """Calculate percentage of late deliveries"""
        # Simulated data - in production, query actual delivery records
        return np.random.uniform(0.1, 0.4)
    
    def _check_weather_disruptions(self):
        """Check for weather-related disruptions"""
        weather_conditions = [
            'Heavy monsoon rains in Northern region',
            'Fog alert in Delhi-NCR affecting airport operations',
            'Cyclone warning along Eastern coast',
            'Snowfall disrupting Himalayan routes',
            'Heat wave affecting warehouse operations'
        ]
        return np.random.choice(weather_conditions) if np.random.random() > 0.6 else None
    
    def _check_fuel_prices(self):
        """Check fuel price changes"""
        # Simulated - in production, integrate with fuel price API
        return np.random.uniform(-0.05, 0.15)
    
    def _check_quality_metrics(self):
        """Check product quality metrics"""
        # Simulated - in production, query quality control data
        return np.random.uniform(0.01, 0.1)
    
    def train_anomaly_detector(self, historical_data):
        """Train anomaly detection model"""
        try:
            df = pd.DataFrame(historical_data)
            
            # Select features for anomaly detection
            features = ['delivery_time', 'quantity_variance', 'price_change', 'order_frequency']
            
            # Prepare data
            X = df[features].fillna(0)
            X_scaled = self.scaler.fit_transform(X)
            
            # Train model
            self.anomaly_detector.fit(X_scaled)
            
            # Save model
            joblib.dump(self.anomaly_detector, 'models/anomaly_detector.pkl')
            joblib.dump(self.scaler, 'models/anomaly_scaler.pkl')
            
            return True
        except Exception as e:
            print(f"Error training anomaly detector: {e}")
            return False
    
    def predict_anomalies(self, new_data):
        """Predict anomalies in new data"""
        try:
            if not hasattr(self.anomaly_detector, 'fit'):
                # Load pre-trained model
                self.anomaly_detector = joblib.load('models/anomaly_detector.pkl')
                self.scaler = joblib.load('models/anomaly_scaler.pkl')
            
            X_scaled = self.scaler.transform([new_data])
            prediction = self.anomaly_detector.predict(X_scaled)
            
            # -1 indicates anomaly, 1 indicates normal
            return prediction[0] == -1
        except:
            return False

# Global detector instance
detector = DisruptionDetector()

def detect_disruptions():
    """Main function to detect disruptions"""
    return detector.detect_all_disruptions()

def get_recent_alerts(limit=10):
    """Get recent disruption alerts"""
    alerts = DisruptionAlert.query.filter_by(resolved=False)\
        .order_by(DisruptionAlert.detected_at.desc())\
        .limit(limit).all()
    
    return [{
        'id': alert.id,
        'type': alert.alert_type,
        'severity': alert.severity,
        'description': alert.description,
        'affected_entities': alert.affected_entities,
        'expected_impact': alert.expected_impact,
        'suggested_action': alert.suggested_action,
        'time': alert.detected_at.strftime('%Y-%m-%d %H:%M'),
        'resolved': alert.resolved
    } for alert in alerts]

def mark_alert_resolved(alert_id):
    """Mark an alert as resolved"""
    alert = DisruptionAlert.query.get(alert_id)
    if alert:
        alert.resolved = True
        db.session.commit()
        return True
    return False

def get_disruption_stats():
    """Get disruption statistics"""
    total_alerts = DisruptionAlert.query.count()
    unresolved = DisruptionAlert.query.filter_by(resolved=False).count()
    
    # Count by severity
    critical = DisruptionAlert.query.filter_by(severity='critical', resolved=False).count()
    high = DisruptionAlert.query.filter_by(severity='high', resolved=False).count()
    medium = DisruptionAlert.query.filter_by(severity='medium', resolved=False).count()
    low = DisruptionAlert.query.filter_by(severity='low', resolved=False).count()
    
    # Count by type
    types = db.session.query(
        DisruptionAlert.alert_type,
        db.func.count(DisruptionAlert.id)
    ).filter_by(resolved=False)\
     .group_by(DisruptionAlert.alert_type).all()
    
    return {
        'total_alerts': total_alerts,
        'unresolved': unresolved,
        'severity_distribution': {
            'critical': critical,
            'high': high,
            'medium': medium,
            'low': low
        },
        'type_distribution': dict(types)
    }
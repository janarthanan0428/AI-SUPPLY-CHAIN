import pandas as pd
import numpy as np
from sklearn.ensemble import RandomForestRegressor
from sklearn.preprocessing import StandardScaler
import joblib
from datetime import datetime, timedelta
import json
import os

# Ensure models directory exists
os.makedirs('models', exist_ok=True)

class DemandForecaster:
    def __init__(self):
        self.model = RandomForestRegressor(n_estimators=100, random_state=42)
        self.scaler = StandardScaler()
        self.is_trained = False
        
    def prepare_features(self, historical_data):
        """Prepare features for training"""
        df = pd.DataFrame(historical_data)
        
        # Feature engineering
        df['month'] = pd.to_datetime(df['date']).dt.month
        df['day_of_week'] = pd.to_datetime(df['date']).dt.dayofweek
        df['quarter'] = pd.to_datetime(df['date']).dt.quarter
        
        # Lag features
        for lag in [1, 7, 30]:
            df[f'lag_{lag}'] = df['demand'].shift(lag)
        
        # Rolling statistics
        df['rolling_mean_7'] = df['demand'].rolling(window=7).mean()
        df['rolling_std_7'] = df['demand'].rolling(window=7).std()
        
        # Drop NaN values
        df = df.dropna()
        
        return df
    
    def train(self, historical_data):
        """Train the forecasting model"""
        df = self.prepare_features(historical_data)
        
        # Features and target
        features = ['month', 'day_of_week', 'quarter', 'lag_1', 'lag_7', 'lag_30', 
                   'rolling_mean_7', 'rolling_std_7']
        X = df[features]
        y = df['demand']
        
        # Scale features
        X_scaled = self.scaler.fit_transform(X)
        
        # Train model
        self.model.fit(X_scaled, y)
        self.is_trained = True
        
        # Save model
        joblib.dump(self.model, 'models/demand_forecaster.pkl')
        joblib.dump(self.scaler, 'models/scaler.pkl')
        
        return self.model.score(X_scaled, y)
    
    def predict(self, last_30_days_demand, periods=30):
        """Predict future demand"""
        if not self.is_trained:
            # Load pre-trained model
            try:
                self.model = joblib.load('models/demand_forecaster.pkl')
                self.scaler = joblib.load('models/scaler.pkl')
                self.is_trained = True
            except:
                # Use simple moving average if model not available
                return self._simple_forecast(last_30_days_demand, periods)
        
        # Prepare prediction data
        today = datetime.now()
        dates = [today + timedelta(days=i) for i in range(periods)]
        
        predictions = []
        for i, date in enumerate(dates):
            features = self._create_features_for_date(date, last_30_days_demand, i)
            features_scaled = self.scaler.transform([features])
            pred = self.model.predict(features_scaled)[0]
            predictions.append(max(0, pred))  # Ensure non-negative
        
        return {
            'dates': [d.strftime('%Y-%m-%d') for d in dates],
            'predicted': predictions,
            'confidence_interval': self._calculate_confidence(predictions)
        }
    
    def _simple_forecast(self, last_30_days_demand, periods):
        """Simple forecasting method as fallback"""
        avg_demand = np.mean(last_30_days_demand)
        std_demand = np.std(last_30_days_demand)
        
        today = datetime.now()
        dates = [today + timedelta(days=i) for i in range(periods)]
        
        # Add some randomness
        predictions = np.random.normal(avg_demand, std_demand * 0.5, periods)
        predictions = np.maximum(predictions, avg_demand * 0.5)  # At least 50% of average
        
        return {
            'dates': [d.strftime('%Y-%m-%d') for d in dates],
            'predicted': predictions.tolist(),
            'confidence_interval': 0.7  # Lower confidence for simple method
        }
    
    def _create_features_for_date(self, date, last_30_days_demand, prediction_step):
        """Create feature vector for a specific date"""
        month = date.month
        day_of_week = date.weekday()
        quarter = (date.month - 1) // 3 + 1
        
        # Use recent data for lags
        lag_1 = last_30_days_demand[-1] if len(last_30_days_demand) > 0 else 0
        lag_7 = last_30_days_demand[-7] if len(last_30_days_demand) > 7 else lag_1
        lag_30 = last_30_days_demand[-30] if len(last_30_days_demand) > 30 else lag_1
        
        # Rolling stats from recent data
        recent_data = last_30_days_demand[-7:] if len(last_30_days_demand) >= 7 else last_30_days_demand
        rolling_mean = np.mean(recent_data) if len(recent_data) > 0 else lag_1
        rolling_std = np.std(recent_data) if len(recent_data) > 1 else 0
        
        return [month, day_of_week, quarter, lag_1, lag_7, lag_30, rolling_mean, rolling_std]
    
    def _calculate_confidence(self, predictions):
        """Calculate confidence interval for predictions"""
        std = np.std(predictions)
        mean = np.mean(predictions)
        cv = std / mean if mean > 0 else 1
        confidence = max(0.5, 1 - cv)  # Higher confidence for lower variation
        return min(0.95, confidence)

# Global forecaster instance
forecaster = DemandForecaster()

def predict_demand(product_id, periods=30):
    """Main function to predict demand"""
    # In production, fetch historical data from database
    
    # Handle seed generation robustly
    try:
        if product_id == 'all':
            seed = 42
        else:
            seed = int(product_id)
    except (ValueError, TypeError):
        # Fallback for non-numeric product IDs
        import zlib
        seed = zlib.adler32(str(product_id).encode('utf-8'))
        
    np.random.seed(seed)
    
    historical_demand = np.random.randint(100, 500, 365).tolist()
    
    # Train model if not trained
    if not forecaster.is_trained:
        dates = pd.date_range(start='2023-01-01', periods=365, freq='D')
        historical_data = [{'date': date.strftime('%Y-%m-%d'), 'demand': demand} 
                          for date, demand in zip(dates, historical_demand)]
        forecaster.train(historical_data)
    
    # Get predictions
    predictions = forecaster.predict(historical_demand[-30:], periods)
    
    # Add product info
    predictions['product_id'] = product_id
    predictions['forecast_date'] = datetime.now().strftime('%Y-%m-%d')
    
    return predictions
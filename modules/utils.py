import os
import json
import hashlib
import random
import string
from datetime import datetime, timedelta
from functools import wraps
from flask import request, jsonify, current_app
import pandas as pd
import numpy as np
from werkzeug.utils import secure_filename

class DataValidator:
    """Data validation utilities"""
    
    @staticmethod
    def validate_email(email):
        """Validate email address"""
        import re
        pattern = r'^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$'
        return bool(re.match(pattern, email))
    
    @staticmethod
    def validate_phone(phone):
        """Validate phone number (Indian format)"""
        import re
        pattern = r'^[6-9]\d{9}$'
        return bool(re.match(pattern, phone))
    
    @staticmethod
    def validate_password(password):
        """Validate password strength"""
        if len(password) < 8:
            return False, "Password must be at least 8 characters long"
        
        if not any(c.isupper() for c in password):
            return False, "Password must contain at least one uppercase letter"
        
        if not any(c.islower() for c in password):
            return False, "Password must contain at least one lowercase letter"
        
        if not any(c.isdigit() for c in password):
            return False, "Password must contain at least one digit"
        
        return True, "Password is strong"
    
    @staticmethod
    def validate_date(date_str, format='%Y-%m-%d'):
        """Validate date string"""
        try:
            datetime.strptime(date_str, format)
            return True
        except ValueError:
            return False
    
    @staticmethod
    def sanitize_input(input_str, max_length=255):
        """Sanitize user input"""
        if not input_str:
            return ""
        
        # Remove HTML tags
        import re
        clean = re.sub('<[^<]+?>', '', str(input_str))
        
        # Trim and limit length
        clean = clean.strip()[:max_length]
        
        return clean

class FileHandler:
    """File handling utilities"""
    
    ALLOWED_EXTENSIONS = {
        'csv': ['csv'],
        'excel': ['xls', 'xlsx'],
        'image': ['png', 'jpg', 'jpeg', 'gif'],
        'json': ['json']
    }
    
    @staticmethod
    def allowed_file(filename, file_type='csv'):
        """Check if file extension is allowed"""
        if '.' not in filename:
            return False
        
        ext = filename.rsplit('.', 1)[1].lower()
        return ext in FileHandler.ALLOWED_EXTENSIONS.get(file_type, [])
    
    @staticmethod
    def generate_filename(original_filename, prefix=''):
        """Generate secure filename"""
        timestamp = datetime.now().strftime('%Y%m%d_%H%M%S')
        random_str = ''.join(random.choices(string.ascii_lowercase + string.digits, k=6))
        ext = original_filename.rsplit('.', 1)[1].lower() if '.' in original_filename else ''
        
        if prefix:
            filename = f"{prefix}_{timestamp}_{random_str}.{ext}"
        else:
            filename = f"{timestamp}_{random_str}.{ext}"
        
        return secure_filename(filename)
    
    @staticmethod
    def save_uploaded_file(file, upload_folder, file_type='csv'):
        """Save uploaded file with validation"""
        if not file:
            return None, "No file provided"
        
        if not FileHandler.allowed_file(file.filename, file_type):
            return None, f"File type not allowed. Allowed types: {FileHandler.ALLOWED_EXTENSIONS.get(file_type)}"
        
        # Create upload directory if it doesn't exist
        os.makedirs(upload_folder, exist_ok=True)
        
        # Generate secure filename
        filename = FileHandler.generate_filename(file.filename, file_type)
        filepath = os.path.join(upload_folder, filename)
        
        try:
            file.save(filepath)
            return filepath, None
        except Exception as e:
            return None, f"Error saving file: {str(e)}"
    
    @staticmethod
    def read_csv(filepath, encoding='utf-8'):
        """Read CSV file with error handling"""
        try:
            df = pd.read_csv(filepath, encoding=encoding)
            return df, None
        except Exception as e:
            return None, f"Error reading CSV: {str(e)}"
    
    @staticmethod
    def read_excel(filepath, sheet_name=0):
        """Read Excel file"""
        try:
            df = pd.read_excel(filepath, sheet_name=sheet_name)
            return df, None
        except Exception as e:
            return None, f"Error reading Excel: {str(e)}"
    
    @staticmethod
    def delete_file(filepath):
        """Delete file safely"""
        try:
            if os.path.exists(filepath):
                os.remove(filepath)
                return True, None
            return False, "File does not exist"
        except Exception as e:
            return False, f"Error deleting file: {str(e)}"

class DataProcessor:
    """Data processing utilities"""
    
    @staticmethod
    def normalize_data(data, method='minmax'):
        """Normalize data using different methods"""
        if method == 'minmax':
            min_val = np.min(data)
            max_val = np.max(data)
            if max_val - min_val == 0:
                return np.zeros_like(data)
            return (data - min_val) / (max_val - min_val)
        
        elif method == 'zscore':
            mean = np.mean(data)
            std = np.std(data)
            if std == 0:
                return np.zeros_like(data)
            return (data - mean) / std
        
        elif method == 'decimal':
            max_val = np.max(np.abs(data))
            if max_val == 0:
                return np.zeros_like(data)
            return data / max_val
        
        return data
    
    @staticmethod
    def handle_missing_values(df, strategy='mean'):
        """Handle missing values in DataFrame"""
        df_clean = df.copy()
        
        for column in df_clean.columns:
            if df_clean[column].dtype in [np.float64, np.int64]:
                if strategy == 'mean':
                    df_clean[column].fillna(df_clean[column].mean(), inplace=True)
                elif strategy == 'median':
                    df_clean[column].fillna(df_clean[column].median(), inplace=True)
                elif strategy == 'mode':
                    df_clean[column].fillna(df_clean[column].mode()[0], inplace=True)
                elif strategy == 'drop':
                    df_clean.dropna(subset=[column], inplace=True)
            else:
                df_clean[column].fillna('', inplace=True)
        
        return df_clean
    
    @staticmethod
    def detect_outliers(data, method='iqr', threshold=1.5):
        """Detect outliers in data"""
        if method == 'iqr':
            q1 = np.percentile(data, 25)
            q3 = np.percentile(data, 75)
            iqr = q3 - q1
            lower_bound = q1 - threshold * iqr
            upper_bound = q3 + threshold * iqr
            outliers = (data < lower_bound) | (data > upper_bound)
        
        elif method == 'zscore':
            mean = np.mean(data)
            std = np.std(data)
            if std == 0:
                return np.zeros_like(data, dtype=bool)
            z_scores = np.abs((data - mean) / std)
            outliers = z_scores > threshold
        
        elif method == 'mad':
            median = np.median(data)
            mad = np.median(np.abs(data - median))
            if mad == 0:
                return np.zeros_like(data, dtype=bool)
            modified_z_scores = 0.6745 * np.abs(data - median) / mad
            outliers = modified_z_scores > threshold
        
        return outliers
    
    @staticmethod
    def aggregate_time_series(df, date_column, value_column, freq='D'):
        """Aggregate time series data"""
        df[date_column] = pd.to_datetime(df[date_column])
        df.set_index(date_column, inplace=True)
        
        aggregated = df[value_column].resample(freq).agg(['sum', 'mean', 'min', 'max', 'std'])
        aggregated.fillna(0, inplace=True)
        
        return aggregated.reset_index()

class SecurityUtils:
    """Security-related utilities"""
    
    @staticmethod
    def generate_api_key(length=32):
        """Generate secure API key"""
        chars = string.ascii_letters + string.digits + '!@#$%^&*'
        return ''.join(random.SystemRandom().choice(chars) for _ in range(length))
    
    @staticmethod
    def hash_data(data, algorithm='sha256'):
        """Hash data using specified algorithm"""
        if algorithm == 'sha256':
            return hashlib.sha256(data.encode()).hexdigest()
        elif algorithm == 'md5':
            return hashlib.md5(data.encode()).hexdigest()
        elif algorithm == 'sha1':
            return hashlib.sha1(data.encode()).hexdigest()
        else:
            raise ValueError(f"Unsupported algorithm: {algorithm}")
    
    @staticmethod
    def generate_otp(length=6):
        """Generate OTP"""
        return ''.join(random.choices(string.digits, k=length))
    
    @staticmethod
    def validate_csrf_token(token):
        """Validate CSRF token"""
        # In production, implement proper CSRF validation
        return len(token) >= 32

class DateTimeUtils:
    """Date and time utilities"""
    
    @staticmethod
    def get_current_time(timezone='Asia/Kolkata'):
        """Get current time in specified timezone"""
        from pytz import timezone as tz
        import pytz
        
        utc_now = datetime.now(pytz.utc)
        local_tz = tz(timezone)
        return utc_now.astimezone(local_tz)
    
    @staticmethod
    def format_date(date_obj, format_str='%Y-%m-%d %H:%M:%S'):
        """Format date object to string"""
        if isinstance(date_obj, str):
            date_obj = datetime.fromisoformat(date_obj.replace('Z', '+00:00'))
        
        return date_obj.strftime(format_str)
    
    @staticmethod
    def parse_date(date_str, format_str='%Y-%m-%d'):
        """Parse date string to datetime object"""
        try:
            return datetime.strptime(date_str, format_str)
        except ValueError:
            return None
    
    @staticmethod
    def get_date_range(start_date, end_date, freq='D'):
        """Get date range between two dates"""
        dates = pd.date_range(start=start_date, end=end_date, freq=freq)
        return [d.strftime('%Y-%m-%d') for d in dates]
    
    @staticmethod
    def calculate_business_days(start_date, end_date):
        """Calculate business days between two dates"""
        from pandas.tseries.offsets import BDay
        
        start = pd.to_datetime(start_date)
        end = pd.to_datetime(end_date)
        
        business_days = pd.bdate_range(start=start, end=end)
        return len(business_days)

class APIResponse:
    """Standard API response format"""
    
    @staticmethod
    def success(data=None, message="Success", status_code=200):
        """Success response"""
        response = {
            'success': True,
            'message': message,
            'data': data,
            'timestamp': datetime.now().isoformat()
        }
        return jsonify(response), status_code
    
    @staticmethod
    def error(message="Error", errors=None, status_code=400):
        """Error response"""
        response = {
            'success': False,
            'message': message,
            'errors': errors,
            'timestamp': datetime.now().isoformat()
        }
        return jsonify(response), status_code
    
    @staticmethod
    def paginated(data, page, per_page, total):
        """Paginated response"""
        total_pages = (total + per_page - 1) // per_page
        
        response = {
            'success': True,
            'data': data,
            'pagination': {
                'page': page,
                'per_page': per_page,
                'total': total,
                'total_pages': total_pages,
                'has_next': page < total_pages,
                'has_prev': page > 1
            },
            'timestamp': datetime.now().isoformat()
        }
        return jsonify(response)

def require_api_key(f):
    """Decorator to require API key"""
    @wraps(f)
    def decorated_function(*args, **kwargs):
        api_key = request.headers.get('X-API-Key') or request.args.get('api_key')
        
        # In production, validate against database
        valid_keys = current_app.config.get('API_KEYS', [])
        
        if not api_key or api_key not in valid_keys:
            return APIResponse.error("Invalid or missing API key", status_code=401)
        
        return f(*args, **kwargs)
    return decorated_function

def rate_limit(max_requests=100, window=3600):
    """Rate limiting decorator"""
    from collections import defaultdict
    from time import time
    
    requests = defaultdict(list)
    
    def decorator(f):
        @wraps(f)
        def decorated_function(*args, **kwargs):
            client_ip = request.remote_addr
            current_time = time()
            
            # Clean old requests
            requests[client_ip] = [req_time for req_time in requests[client_ip] 
                                  if current_time - req_time < window]
            
            # Check rate limit
            if len(requests[client_ip]) >= max_requests:
                return APIResponse.error("Rate limit exceeded", status_code=429)
            
            # Add current request
            requests[client_ip].append(current_time)
            
            return f(*args, **kwargs)
        return decorated_function
    return decorator

def log_activity(activity_type):
    """Decorator to log user activity"""
    def decorator(f):
        @wraps(f)
        def decorated_function(*args, **kwargs):
            # In production, log to database
            print(f"[Activity] {activity_type} - {datetime.now()}")
            return f(*args, **kwargs)
        return decorated_function
    return decorator

def calculate_metrics(data_points):
    """Calculate basic statistics for data points"""
    if not data_points:
        return {}
    
    arr = np.array(data_points)
    
    metrics = {
        'count': len(arr),
        'mean': float(np.mean(arr)),
        'median': float(np.median(arr)),
        'std': float(np.std(arr)),
        'min': float(np.min(arr)),
        'max': float(np.max(arr)),
        'q1': float(np.percentile(arr, 25)),
        'q3': float(np.percentile(arr, 75)),
        'iqr': float(np.percentile(arr, 75) - np.percentile(arr, 25))
    }
    
    return metrics

def generate_sample_data(data_type, n_samples=100):
    """Generate sample data for testing"""
    if data_type == 'demand':
        dates = pd.date_range(start='2024-01-01', periods=n_samples, freq='D')
        base_demand = 100
        trend = np.linspace(0, 50, n_samples)
        seasonality = 20 * np.sin(2 * np.pi * np.arange(n_samples) / 30)
        noise = np.random.normal(0, 10, n_samples)
        demand = base_demand + trend + seasonality + noise
        
        return pd.DataFrame({
            'date': dates,
            'demand': np.maximum(demand, 0).astype(int)
        })
    
    elif data_type == 'inventory':
        products = [f'Product_{i}' for i in range(1, 11)]
        
        return pd.DataFrame({
            'product': products,
            'current_stock': np.random.randint(50, 500, 10),
            'min_stock': np.random.randint(20, 100, 10),
            'max_stock': np.random.randint(500, 2000, 10),
            'unit_cost': np.random.uniform(10, 100, 10).round(2)
        })
    
    elif data_type == 'suppliers':
        suppliers = [f'Supplier_{i}' for i in range(1, 6)]
        
        return pd.DataFrame({
            'supplier': suppliers,
            'reliability_score': np.random.uniform(70, 99, 5).round(1),
            'avg_lead_time': np.random.randint(3, 21, 5),
            'quality_score': np.random.uniform(85, 99, 5).round(1),
            'cost_index': np.random.uniform(0.8, 1.2, 5).round(2)
        })
    
    return None
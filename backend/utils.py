import hashlib
import hmac
import secrets
from datetime import datetime
import json

def generate_api_key():
    """Generate a secure API key"""
    return secrets.token_urlsafe(32)

def hash_data(data, secret_key):
    """Create HMAC hash of data"""
    return hmac.new(
        secret_key.encode('utf-8'),
        data.encode('utf-8'),
        hashlib.sha256
    ).hexdigest()

def verify_data_integrity(data, signature, secret_key):
    """Verify data integrity using HMAC"""
    expected_signature = hash_data(data, secret_key)
    return hmac.compare_digest(signature, expected_signature)

def sanitize_input(input_string):
    """Basic input sanitization"""
    if not isinstance(input_string, str):
        return str(input_string)
    
    # Remove potentially dangerous characters
    dangerous_chars = ['<', '>', '"', "'", '&', '\x00']
    for char in dangerous_chars:
        input_string = input_string.replace(char, '')
    
    return input_string.strip()

def format_currency(amount, currency='BTC'):
    """Format currency amounts consistently"""
    if currency == 'BTC':
        return f"{amount:.8f} BTC"
    elif currency == 'USD':
        return f"${amount:,.2f}"
    else:
        return f"{amount:.8f} {currency}"

def calculate_risk_score(factors):
    """Calculate risk score based on multiple factors"""
    if not factors:
        return 0.0
    
    # Weighted risk calculation
    weights = {
        'entity_type_risk': 0.3,
        'transaction_pattern_risk': 0.25,
        'source_reliability_risk': 0.2,
        'volume_risk': 0.15,
        'time_risk': 0.1
    }
    
    total_score = 0.0
    total_weight = 0.0
    
    for factor, value in factors.items():
        if factor in weights:
            total_score += value * weights[factor]
            total_weight += weights[factor]
    
    return min(1.0, total_score / total_weight if total_weight > 0 else 0.0)

def log_security_event(event_type, user_id, details, ip_address=None):
    """Log security-related events"""
    log_entry = {
        'timestamp': datetime.utcnow().isoformat(),
        'event_type': event_type,
        'user_id': user_id,
        'details': details,
        'ip_address': ip_address
    }
    
    # In production, this would go to a security log file or SIEM
    print(f"SECURITY EVENT: {json.dumps(log_entry)}")

class RateLimiter:
    """Simple in-memory rate limiter"""
    
    def __init__(self):
        self.requests = {}
    
    def is_allowed(self, key, limit=100, window=3600):
        """Check if request is within rate limit"""
        now = datetime.utcnow().timestamp()
        
        if key not in self.requests:
            self.requests[key] = []
        
        # Clean old requests
        self.requests[key] = [
            req_time for req_time in self.requests[key]
            if now - req_time < window
        ]
        
        # Check limit
        if len(self.requests[key]) >= limit:
            return False
        
        # Add current request
        self.requests[key].append(now)
        return True

# Global rate limiter instance
rate_limiter = RateLimiter()

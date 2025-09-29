from flask_sqlalchemy import SQLAlchemy
from datetime import datetime
from app import db

class User(db.Model):
    __tablename__ = 'users'
    
    id = db.Column(db.Integer, primary_key=True)
    username = db.Column(db.String(80), unique=True, nullable=False)
    password_hash = db.Column(db.String(255), nullable=False)
    is_admin = db.Column(db.Boolean, default=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    def to_dict(self):
        return {
            'id': self.id,
            'username': self.username,
            'is_admin': self.is_admin,
            'created_at': self.created_at.isoformat()
        }

class Entity(db.Model):
    __tablename__ = 'entities'
    
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(255), nullable=False)
    entity_type = db.Column(db.String(100), nullable=False)  # exchange, mixer, darknet, etc.
    risk_score = db.Column(db.Float, default=0.0)
    confidence_level = db.Column(db.Float, default=0.0)
    description = db.Column(db.Text)
    source = db.Column(db.String(255))
    source_reliability = db.Column(db.String(50), default='unknown')  # high, medium, low, unknown
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    # Relationships
    addresses = db.relationship('Address', backref='entity', lazy=True, cascade='all, delete-orphan')
    
    def to_dict(self):
        return {
            'id': self.id,
            'name': self.name,
            'entity_type': self.entity_type,
            'risk_score': self.risk_score,
            'confidence_level': self.confidence_level,
            'description': self.description,
            'source': self.source,
            'source_reliability': self.source_reliability,
            'address_count': len(self.addresses),
            'created_at': self.created_at.isoformat(),
            'updated_at': self.updated_at.isoformat()
        }

class Address(db.Model):
    __tablename__ = 'addresses'
    
    id = db.Column(db.Integer, primary_key=True)
    address = db.Column(db.String(255), unique=True, nullable=False, index=True)
    blockchain = db.Column(db.String(50), nullable=False, default='bitcoin')
    entity_id = db.Column(db.Integer, db.ForeignKey('entities.id'), nullable=True)
    risk_score = db.Column(db.Float, default=0.0)
    confidence_level = db.Column(db.Float, default=0.0)
    first_seen = db.Column(db.DateTime, default=datetime.utcnow)
    last_seen = db.Column(db.DateTime, default=datetime.utcnow)
    transaction_count = db.Column(db.Integer, default=0)
    total_received = db.Column(db.Float, default=0.0)
    total_sent = db.Column(db.Float, default=0.0)
    balance = db.Column(db.Float, default=0.0)
    tags = db.Column(db.Text)  # JSON string of tags
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    # Relationships
    sent_transactions = db.relationship('Transaction', foreign_keys='Transaction.from_address_id', backref='from_address', lazy=True)
    received_transactions = db.relationship('Transaction', foreign_keys='Transaction.to_address_id', backref='to_address', lazy=True)
    
    def to_dict(self):
        return {
            'id': self.id,
            'address': self.address,
            'blockchain': self.blockchain,
            'entity_id': self.entity_id,
            'entity_name': self.entity.name if self.entity else None,
            'risk_score': self.risk_score,
            'confidence_level': self.confidence_level,
            'first_seen': self.first_seen.isoformat(),
            'last_seen': self.last_seen.isoformat(),
            'transaction_count': self.transaction_count,
            'total_received': self.total_received,
            'total_sent': self.total_sent,
            'balance': self.balance,
            'tags': self.tags,
            'created_at': self.created_at.isoformat(),
            'updated_at': self.updated_at.isoformat()
        }

class Transaction(db.Model):
    __tablename__ = 'transactions'
    
    id = db.Column(db.Integer, primary_key=True)
    tx_hash = db.Column(db.String(255), unique=True, nullable=False, index=True)
    blockchain = db.Column(db.String(50), nullable=False, default='bitcoin')
    from_address_id = db.Column(db.Integer, db.ForeignKey('addresses.id'), nullable=True)
    to_address_id = db.Column(db.Integer, db.ForeignKey('addresses.id'), nullable=True)
    amount = db.Column(db.Float, nullable=False)
    fee = db.Column(db.Float, default=0.0)
    block_height = db.Column(db.Integer)
    timestamp = db.Column(db.DateTime, nullable=False)
    risk_score = db.Column(db.Float, default=0.0)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    def to_dict(self):
        return {
            'id': self.id,
            'tx_hash': self.tx_hash,
            'blockchain': self.blockchain,
            'from_address_id': self.from_address_id,
            'to_address_id': self.to_address_id,
            'from_address': self.from_address.address if self.from_address else None,
            'to_address': self.to_address.address if self.to_address else None,
            'amount': self.amount,
            'fee': self.fee,
            'block_height': self.block_height,
            'timestamp': self.timestamp.isoformat(),
            'risk_score': self.risk_score,
            'created_at': self.created_at.isoformat()
        }

class ScrapingJob(db.Model):
    __tablename__ = 'scraping_jobs'
    
    id = db.Column(db.Integer, primary_key=True)
    job_type = db.Column(db.String(100), nullable=False)
    status = db.Column(db.String(50), default='pending')  # pending, running, completed, failed
    started_at = db.Column(db.DateTime)
    completed_at = db.Column(db.DateTime)
    entities_processed = db.Column(db.Integer, default=0)
    addresses_processed = db.Column(db.Integer, default=0)
    transactions_processed = db.Column(db.Integer, default=0)
    error_message = db.Column(db.Text)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    def to_dict(self):
        return {
            'id': self.id,
            'job_type': self.job_type,
            'status': self.status,
            'started_at': self.started_at.isoformat() if self.started_at else None,
            'completed_at': self.completed_at.isoformat() if self.completed_at else None,
            'entities_processed': self.entities_processed,
            'addresses_processed': self.addresses_processed,
            'transactions_processed': self.transactions_processed,
            'error_message': self.error_message,
            'created_at': self.created_at.isoformat()
        }

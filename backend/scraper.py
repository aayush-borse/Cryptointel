import os
import json
import random
import requests
from datetime import datetime, timedelta
from models import Entity, Address, Transaction, ScrapingJob
from app import db
from utils import calculate_risk_score, log_security_event
import time
import threading

class ScraperService:
    def __init__(self):
        self.sample_data_path = os.path.join(os.path.dirname(__file__), '..', 'sample_data')
        self.is_running = False
        self.current_job = None
        
    def run_scraping_job(self, job_type='sample_data_import'):
        """Run a scraping job using sample data or external sources"""
        if self.is_running:
            return {'error': 'Scraping job already running'}
        
        self.is_running = True
        
        job = ScrapingJob(
            job_type=job_type,
            status='running',
            started_at=datetime.utcnow()
        )
        db.session.add(job)
        db.session.commit()
        self.current_job = job
        
        try:
            if job_type == 'sample_data_import':
                result = self._process_sample_data()
            elif job_type == 'blockchain_analysis':
                result = self._run_blockchain_analysis()
            elif job_type == 'threat_intelligence':
                result = self._process_threat_intelligence()
            else:
                result = self._process_sample_data()
            
            job.status = 'completed'
            job.completed_at = datetime.utcnow()
            job.entities_processed = result.get('entities', 0)
            job.addresses_processed = result.get('addresses', 0)
            job.transactions_processed = result.get('transactions', 0)
            
            db.session.commit()
            
            log_security_event('scraping_completed', 'system', f'Job {job.id} completed successfully')
            
            return result
            
        except Exception as e:
            job.status = 'failed'
            job.error_message = str(e)
            job.completed_at = datetime.utcnow()
            db.session.commit()
            
            log_security_event('scraping_failed', 'system', f'Job {job.id} failed: {str(e)}')
            raise e
        finally:
            self.is_running = False
            self.current_job = None
    
    def _process_sample_data(self):
        """Process sample data from the sample_data directory"""
        entities_created = 0
        addresses_created = 0
        transactions_created = 0
        
        # Enhanced sample entities with more realistic data
        sample_entities = [
            {
                'name': 'Silk Road Marketplace',
                'entity_type': 'darknet_market',
                'risk_score': 0.95,
                'confidence_level': 0.9,
                'description': 'Defunct darknet marketplace shut down by FBI in 2013',
                'source': 'Law Enforcement Database',
                'source_reliability': 'high'
            },
            {
                'name': 'Binance Exchange',
                'entity_type': 'exchange',
                'risk_score': 0.1,
                'confidence_level': 0.95,
                'description': 'Major cryptocurrency exchange with global operations',
                'source': 'Public Registry',
                'source_reliability': 'high'
            },
            {
                'name': 'ChipMixer Service',
                'entity_type': 'mixer',
                'risk_score': 0.8,
                'confidence_level': 0.85,
                'description': 'Bitcoin mixing service shut down in 2023',
                'source': 'Blockchain Analysis',
                'source_reliability': 'high'
            },
            {
                'name': 'WannaCry Ransomware',
                'entity_type': 'ransomware',
                'risk_score': 0.98,
                'confidence_level': 0.95,
                'description': 'Global ransomware attack from 2017',
                'source': 'Threat Intelligence',
                'source_reliability': 'high'
            },
            {
                'name': 'Coinbase Exchange',
                'entity_type': 'exchange',
                'risk_score': 0.05,
                'confidence_level': 0.98,
                'description': 'Regulated US cryptocurrency exchange',
                'source': 'Public Registry',
                'source_reliability': 'high'
            },
            {
                'name': 'Lazarus Group',
                'entity_type': 'hacker_group',
                'risk_score': 0.99,
                'confidence_level': 0.92,
                'description': 'North Korean state-sponsored hacking group',
                'source': 'Intelligence Agencies',
                'source_reliability': 'high'
            },
            {
                'name': 'Hydra Market',
                'entity_type': 'darknet_market',
                'risk_score': 0.93,
                'confidence_level': 0.88,
                'description': 'Russian darknet marketplace shut down in 2022',
                'source': 'Law Enforcement',
                'source_reliability': 'high'
            },
            {
                'name': 'Kraken Exchange',
                'entity_type': 'exchange',
                'risk_score': 0.08,
                'confidence_level': 0.96,
                'description': 'US-based cryptocurrency exchange',
                'source': 'Public Registry',
                'source_reliability': 'high'
            },
            {
                'name': 'Conti Ransomware',
                'entity_type': 'ransomware',
                'risk_score': 0.96,
                'confidence_level': 0.89,
                'description': 'Ransomware-as-a-Service operation',
                'source': 'Cybersecurity Firms',
                'source_reliability': 'high'
            },
            {
                'name': 'Wasabi Wallet',
                'entity_type': 'privacy_tool',
                'risk_score': 0.4,
                'confidence_level': 0.7,
                'description': 'Privacy-focused Bitcoin wallet with CoinJoin',
                'source': 'Open Source Intelligence',
                'source_reliability': 'medium'
            }
        ]
        
        for entity_data in sample_entities:
            existing = Entity.query.filter_by(name=entity_data['name']).first()
            if not existing:
                entity = Entity(**entity_data)
                db.session.add(entity)
                entities_created += 1
                
                # Add some delay to simulate real scraping
                time.sleep(0.1)
        
        db.session.commit()
        
        # Create sample addresses for each entity
        entities = Entity.query.all()
        for entity in entities:
            # Create 5-15 addresses per entity based on entity type
            if entity.entity_type == 'exchange':
                num_addresses = random.randint(10, 20)
            elif entity.entity_type in ['darknet_market', 'ransomware']:
                num_addresses = random.randint(8, 15)
            else:
                num_addresses = random.randint(3, 8)
                
            for i in range(num_addresses):
                address_str = self._generate_sample_address(entity.entity_type)
                
                existing = Address.query.filter_by(address=address_str).first()
                if not existing:
                    # Calculate risk factors for more realistic risk scoring
                    risk_factors = {
                        'entity_type_risk': self._get_entity_type_risk(entity.entity_type),
                        'transaction_pattern_risk': random.uniform(0.1, 0.9),
                        'source_reliability_risk': self._get_source_reliability_risk(entity.source_reliability),
                        'volume_risk': random.uniform(0.0, 0.8),
                        'time_risk': random.uniform(0.0, 0.3)
                    }
                    
                    calculated_risk = calculate_risk_score(risk_factors)
                    
                    address = Address(
                        address=address_str,
                        blockchain=self._get_blockchain_for_entity(entity.entity_type),
                        entity_id=entity.id,
                        risk_score=calculated_risk,
                        confidence_level=entity.confidence_level + random.uniform(-0.1, 0.1),
                        first_seen=datetime.utcnow() - timedelta(days=random.randint(1, 1095)),
                        last_seen=datetime.utcnow() - timedelta(days=random.randint(0, 30)),
                        transaction_count=random.randint(1, 2000),
                        total_received=random.uniform(0.01, 1000.0),
                        total_sent=random.uniform(0.01, 1000.0),
                        balance=random.uniform(0.0, 100.0),
                        tags=json.dumps(self._generate_address_tags(entity.entity_type))
                    )
                    db.session.add(address)
                    addresses_created += 1
                    
                    time.sleep(0.05)  # Simulate processing time
        
        db.session.commit()
        
        # Create realistic transaction patterns
        addresses = Address.query.all()
        if len(addresses) >= 2:
            # Create different transaction patterns based on entity types
            for _ in range(200):  # Create 200 sample transactions
                from_addr = random.choice(addresses)
                
                # Create realistic transaction patterns
                if from_addr.entity and from_addr.entity.entity_type == 'exchange':
                    # Exchanges tend to have many small outgoing transactions
                    to_addr = random.choice([a for a in addresses if a.id != from_addr.id])
                    amount = random.uniform(0.001, 50.0)
                elif from_addr.entity and from_addr.entity.entity_type in ['darknet_market', 'ransomware']:
                    # Criminal entities tend to move to mixers or other suspicious addresses
                    suspicious_addresses = [a for a in addresses if a.entity and 
                                          a.entity.entity_type in ['mixer', 'privacy_tool'] and a.id != from_addr.id]
                    if suspicious_addresses:
                        to_addr = random.choice(suspicious_addresses)
                    else:
                        to_addr = random.choice([a for a in addresses if a.id != from_addr.id])
                    amount = random.uniform(0.1, 500.0)
                else:
                    to_addr = random.choice([a for a in addresses if a.id != from_addr.id])
                    amount = random.uniform(0.001, 100.0)
                
                tx_hash = self._generate_sample_tx_hash()
                existing = Transaction.query.filter_by(tx_hash=tx_hash).first()
                if not existing:
                    # Calculate transaction risk based on involved addresses
                    tx_risk = (from_addr.risk_score + to_addr.risk_score) / 2
                    if amount > 100:  # Large transactions are riskier
                        tx_risk = min(1.0, tx_risk + 0.1)
                    
                    transaction = Transaction(
                        tx_hash=tx_hash,
                        blockchain=from_addr.blockchain,
                        from_address_id=from_addr.id,
                        to_address_id=to_addr.id,
                        amount=amount,
                        fee=random.uniform(0.0001, 0.01),
                        block_height=random.randint(700000, 850000),
                        timestamp=datetime.utcnow() - timedelta(days=random.randint(0, 365)),
                        risk_score=tx_risk
                    )
                    db.session.add(transaction)
                    transactions_created += 1
                    
                    time.sleep(0.02)  # Simulate processing time
        
        db.session.commit()
        
        return {
            'entities': entities_created,
            'addresses': addresses_created,
            'transactions': transactions_created,
            'message': 'Sample data processing completed successfully'
        }
    
    def _run_blockchain_analysis(self):
        """Simulate blockchain analysis job"""
        # This would connect to blockchain APIs in production
        time.sleep(2)  # Simulate analysis time
        
        # Update existing addresses with new analysis
        addresses = Address.query.limit(50).all()
        updated = 0
        
        for address in addresses:
            # Simulate updated risk analysis
            address.risk_score = min(1.0, address.risk_score + random.uniform(-0.1, 0.1))
            address.confidence_level = min(1.0, address.confidence_level + random.uniform(0.0, 0.05))
            address.updated_at = datetime.utcnow()
            updated += 1
        
        db.session.commit()
        
        return {
            'addresses': updated,
            'message': 'Blockchain analysis completed'
        }
    
    def _process_threat_intelligence(self):
        """Simulate threat intelligence processing"""
        time.sleep(3)  # Simulate processing time
        
        # Create new high-risk entities from threat intelligence
        threat_entities = [
            {
                'name': f'Threat Actor {random.randint(1000, 9999)}',
                'entity_type': 'hacker_group',
                'risk_score': random.uniform(0.8, 0.99),
                'confidence_level': random.uniform(0.7, 0.9),
                'description': 'Newly identified threat actor from intelligence feeds',
                'source': 'Threat Intelligence Feed',
                'source_reliability': 'medium'
            }
        ]
        
        entities_created = 0
        for entity_data in threat_entities:
            entity = Entity(**entity_data)
            db.session.add(entity)
            entities_created += 1
        
        db.session.commit()
        
        return {
            'entities': entities_created,
            'message': 'Threat intelligence processing completed'
        }
    
    def _generate_sample_address(self, entity_type='unknown'):
        """Generate a sample cryptocurrency address"""
        if entity_type in ['exchange', 'mixer']:
            # Generate more realistic exchange-style addresses
            chars = '123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz'
            return '1' + ''.join(random.choice(chars) for _ in range(33))
        else:
            # Generate standard Bitcoin addresses
            chars = '123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz'
            return '1' + ''.join(random.choice(chars) for _ in range(33))
    
    def _generate_sample_tx_hash(self):
        """Generate a sample transaction hash"""
        chars = '0123456789abcdef'
        return ''.join(random.choice(chars) for _ in range(64))
    
    def _get_entity_type_risk(self, entity_type):
        """Get base risk score for entity type"""
        risk_map = {
            'darknet_market': 0.9,
            'ransomware': 0.95,
            'hacker_group': 0.9,
            'mixer': 0.7,
            'privacy_tool': 0.4,
            'exchange': 0.1,
            'wallet': 0.2,
            'unknown': 0.5
        }
        return risk_map.get(entity_type, 0.5)
    
    def _get_source_reliability_risk(self, reliability):
        """Convert source reliability to risk factor"""
        reliability_map = {
            'high': 0.1,
            'medium': 0.3,
            'low': 0.6,
            'unknown': 0.8
        }
        return reliability_map.get(reliability, 0.8)
    
    def _get_blockchain_for_entity(self, entity_type):
        """Get appropriate blockchain for entity type"""
        if entity_type in ['exchange', 'mixer']:
            return random.choice(['bitcoin', 'ethereum', 'litecoin'])
        else:
            return 'bitcoin'
    
    def _generate_address_tags(self, entity_type):
        """Generate realistic tags for addresses"""
        base_tags = []
        
        if entity_type == 'exchange':
            base_tags = ['exchange', 'verified', 'high_volume']
        elif entity_type == 'darknet_market':
            base_tags = ['darknet', 'illegal', 'high_risk']
        elif entity_type == 'ransomware':
            base_tags = ['ransomware', 'criminal', 'high_risk']
        elif entity_type == 'mixer':
            base_tags = ['mixer', 'privacy', 'suspicious']
        elif entity_type == 'hacker_group':
            base_tags = ['hacker', 'criminal', 'state_sponsored']
        else:
            base_tags = ['unknown']
        
        # Add some random additional tags
        additional_tags = ['monitored', 'flagged', 'investigated', 'reported']
        if random.random() > 0.7:
            base_tags.append(random.choice(additional_tags))
        
        return base_tags
    
    def get_job_status(self):
        """Get current job status"""
        if self.current_job:
            return {
                'running': self.is_running,
                'job_id': self.current_job.id,
                'job_type': self.current_job.job_type,
                'started_at': self.current_job.started_at.isoformat()
            }
        return {'running': False}

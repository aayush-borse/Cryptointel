from flask import Blueprint, jsonify, request, send_file
from flask_jwt_extended import jwt_required, get_jwt_identity
from models import Entity, Address, Transaction, ScrapingJob, User
from app import db
from auth import admin_required, get_current_user
from utils import sanitize_input, rate_limiter, log_security_event, calculate_risk_score
import csv
import json
from io import StringIO, BytesIO
import pandas as pd
from datetime import datetime, timedelta
import zipfile
import tempfile
import os

api_bp = Blueprint('api', __name__)

@api_bp.before_request
def rate_limit_check():
    """Apply rate limiting to API endpoints"""
    if request.endpoint and 'api.' in request.endpoint:
        client_ip = request.remote_addr
        if not rate_limiter.is_allowed(f"api_{client_ip}", limit=1000, window=3600):
            return jsonify({'error': 'Rate limit exceeded'}), 429

@api_bp.route('/entities', methods=['GET'])
@jwt_required()
def get_entities():
    try:
        page = request.args.get('page', 1, type=int)
        per_page = min(request.args.get('per_page', 20, type=int), 100)  # Max 100 per page
        search = sanitize_input(request.args.get('search', ''))
        entity_type = sanitize_input(request.args.get('type', ''))
        risk_min = request.args.get('risk_min', 0.0, type=float)
        risk_max = request.args.get('risk_max', 1.0, type=float)
        sort_by = request.args.get('sort_by', 'created_at')
        sort_order = request.args.get('sort_order', 'desc')
        
        query = Entity.query
        
        # Apply filters
        if search:
            query = query.filter(Entity.name.contains(search))
        
        if entity_type:
            query = query.filter(Entity.entity_type == entity_type)
        
        if risk_min > 0 or risk_max < 1:
            query = query.filter(Entity.risk_score.between(risk_min, risk_max))
        
        # Apply sorting
        if hasattr(Entity, sort_by):
            if sort_order.lower() == 'desc':
                query = query.order_by(getattr(Entity, sort_by).desc())
            else:
                query = query.order_by(getattr(Entity, sort_by))
        
        entities = query.paginate(
            page=page, 
            per_page=per_page, 
            error_out=False
        )
        
        # Get entity types for filter dropdown
        entity_types = db.session.query(Entity.entity_type).distinct().all()
        entity_types = [et[0] for et in entity_types]
        
        return jsonify({
            'entities': [entity.to_dict() for entity in entities.items],
            'total': entities.total,
            'pages': entities.pages,
            'current_page': page,
            'per_page': per_page,
            'entity_types': entity_types
        })
    except Exception as e:
        log_security_event('api_error', get_jwt_identity(), f'Error in get_entities: {str(e)}')
        return jsonify({'error': 'Internal server error'}), 500

@api_bp.route('/entities/<int:entity_id>', methods=['GET'])
@jwt_required()
def get_entity(entity_id):
    try:
        entity = Entity.query.get_or_404(entity_id)
        
        # Get related addresses and transactions
        addresses = Address.query.filter_by(entity_id=entity_id).all()
        
        # Get recent transactions for this entity's addresses
        address_ids = [addr.id for addr in addresses]
        recent_transactions = Transaction.query.filter(
            (Transaction.from_address_id.in_(address_ids)) |
            (Transaction.to_address_id.in_(address_ids))
        ).order_by(Transaction.timestamp.desc()).limit(10).all()
        
        return jsonify({
            'entity': entity.to_dict(),
            'addresses': [addr.to_dict() for addr in addresses],
            'recent_transactions': [tx.to_dict() for tx in recent_transactions]
        })
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@api_bp.route('/entities', methods=['POST'])
@admin_required
def create_entity():
    try:
        data = request.get_json()
        
        # Validate required fields
        required_fields = ['name', 'entity_type']
        for field in required_fields:
            if field not in data:
                return jsonify({'error': f'Missing required field: {field}'}), 400
        
        # Check if entity already exists
        existing = Entity.query.filter_by(name=data['name']).first()
        if existing:
            return jsonify({'error': 'Entity with this name already exists'}), 409
        
        entity = Entity(
            name=sanitize_input(data['name']),
            entity_type=sanitize_input(data['entity_type']),
            risk_score=data.get('risk_score', 0.0),
            confidence_level=data.get('confidence_level', 0.0),
            description=sanitize_input(data.get('description', '')),
            source=sanitize_input(data.get('source', '')),
            source_reliability=sanitize_input(data.get('source_reliability', 'unknown'))
        )
        
        db.session.add(entity)
        db.session.commit()
        
        log_security_event('entity_created', get_jwt_identity(), f'Created entity: {entity.name}')
        
        return jsonify({'entity': entity.to_dict()}), 201
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@api_bp.route('/addresses', methods=['GET'])
@jwt_required()
def get_addresses():
    try:
        page = request.args.get('page', 1, type=int)
        per_page = min(request.args.get('per_page', 20, type=int), 100)
        search = sanitize_input(request.args.get('search', ''))
        blockchain = sanitize_input(request.args.get('blockchain', ''))
        entity_id = request.args.get('entity_id', type=int)
        
        query = Address.query
        
        if search:
            query = query.filter(Address.address.contains(search))
        
        if blockchain:
            query = query.filter(Address.blockchain == blockchain)
        
        if entity_id:
            query = query.filter(Address.entity_id == entity_id)
        
        addresses = query.paginate(
            page=page, 
            per_page=per_page, 
            error_out=False
        )
        
        # Get available blockchains for filter
        blockchains = db.session.query(Address.blockchain).distinct().all()
        blockchains = [bc[0] for bc in blockchains]
        
        return jsonify({
            'addresses': [address.to_dict() for address in addresses.items],
            'total': addresses.total,
            'pages': addresses.pages,
            'current_page': page,
            'per_page': per_page,
            'blockchains': blockchains
        })
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@api_bp.route('/addresses/<int:address_id>/transactions', methods=['GET'])
@jwt_required()
def get_address_transactions(address_id):
    try:
        address = Address.query.get_or_404(address_id)
        page = request.args.get('page', 1, type=int)
        per_page = min(request.args.get('per_page', 20, type=int), 100)
        
        transactions = Transaction.query.filter(
            (Transaction.from_address_id == address_id) |
            (Transaction.to_address_id == address_id)
        ).order_by(Transaction.timestamp.desc()).paginate(
            page=page,
            per_page=per_page,
            error_out=False
        )
        
        return jsonify({
            'address': address.to_dict(),
            'transactions': [tx.to_dict() for tx in transactions.items],
            'total': transactions.total,
            'pages': transactions.pages,
            'current_page': page
        })
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@api_bp.route('/network_data', methods=['GET'])
@jwt_required()
def get_network_data():
    try:
        # Get parameters for filtering
        limit = min(request.args.get('limit', 100, type=int), 500)
        min_risk = request.args.get('min_risk', 0.0, type=float)
        entity_types = request.args.getlist('entity_types')
        
        # Build query with filters
        entity_query = Entity.query.filter(Entity.risk_score >= min_risk)
        if entity_types:
            entity_query = entity_query.filter(Entity.entity_type.in_(entity_types))
        
        entities = entity_query.limit(limit).all()
        
        # Get addresses for these entities
        entity_ids = [e.id for e in entities]
        addresses = Address.query.filter(Address.entity_id.in_(entity_ids)).limit(limit * 2).all()
        
        # Get transactions between these addresses
        address_ids = [a.id for a in addresses]
        transactions = Transaction.query.filter(
            Transaction.from_address_id.in_(address_ids),
            Transaction.to_address_id.in_(address_ids)
        ).limit(limit * 3).all()
        
        nodes = []
        links = []
        
        # Add entity nodes
        for entity in entities:
            nodes.append({
                'id': f'entity_{entity.id}',
                'name': entity.name,
                'type': 'entity',
                'entity_type': entity.entity_type,
                'risk_score': entity.risk_score,
                'confidence_level': entity.confidence_level,
                'size': max(15, entity.risk_score * 30),
                'color': get_risk_color(entity.risk_score)
            })
        
        # Add address nodes
        for address in addresses:
            nodes.append({
                'id': f'address_{address.id}',
                'name': f"{address.address[:8]}...{address.address[-8:]}",
                'full_address': address.address,
                'type': 'address',
                'blockchain': address.blockchain,
                'risk_score': address.risk_score,
                'size': max(8, address.risk_score * 20),
                'color': get_risk_color(address.risk_score)
            })
            
            # Link address to entity
            if address.entity_id:
                links.append({
                    'source': f'entity_{address.entity_id}',
                    'target': f'address_{address.id}',
                    'type': 'ownership',
                    'strength': 1.0
                })
        
        # Add transaction links
        for transaction in transactions:
            if transaction.from_address_id and transaction.to_address_id:
                links.append({
                    'source': f'address_{transaction.from_address_id}',
                    'target': f'address_{transaction.to_address_id}',
                    'type': 'transaction',
                    'amount': transaction.amount,
                    'risk_score': transaction.risk_score,
                    'timestamp': transaction.timestamp.isoformat(),
                    'strength': min(1.0, transaction.amount / 10.0)
                })
        
        return jsonify({
            'nodes': nodes,
            'links': links,
            'stats': {
                'entities': len(entities),
                'addresses': len(addresses),
                'transactions': len(transactions)
            }
        })
    except Exception as e:
        return jsonify({'error': str(e)}), 500

def get_risk_color(risk_score):
    """Get color based on risk score"""
    if risk_score >= 0.8:
        return '#dc2626'  # Red
    elif risk_score >= 0.6:
        return '#ea580c'  # Orange
    elif risk_score >= 0.4:
        return '#ca8a04'  # Yellow
    elif risk_score >= 0.2:
        return '#16a34a'  # Green
    else:
        return '#0891b2'  # Blue

@api_bp.route('/dashboard_stats', methods=['GET'])
@jwt_required()
def get_dashboard_stats():
    try:
        # Basic counts
        total_entities = Entity.query.count()
        total_addresses = Address.query.count()
        total_transactions = Transaction.query.count()
        
        # Risk distribution
        high_risk_entities = Entity.query.filter(Entity.risk_score >= 0.7).count()
        medium_risk_entities = Entity.query.filter(Entity.risk_score.between(0.3, 0.7)).count()
        low_risk_entities = Entity.query.filter(Entity.risk_score < 0.3).count()
        
        # Entity type distribution
        entity_type_stats = db.session.query(
            Entity.entity_type,
            db.func.count(Entity.id).label('count')
        ).group_by(Entity.entity_type).all()
        
        # Recent activity (last 30 days)
        thirty_days_ago = datetime.utcnow() - timedelta(days=30)
        recent_entities = Entity.query.filter(Entity.created_at >= thirty_days_ago).count()
        recent_addresses = Address.query.filter(Address.created_at >= thirty_days_ago).count()
        recent_transactions = Transaction.query.filter(Transaction.timestamp >= thirty_days_ago).count()
        
        # Activity over time (last 14 days)
        activity_data = []
        for i in range(14):
            date = datetime.utcnow() - timedelta(days=i)
            day_start = date.replace(hour=0, minute=0, second=0, microsecond=0)
            day_end = day_start + timedelta(days=1)
            
            entities_count = Entity.query.filter(
                Entity.created_at >= day_start,
                Entity.created_at < day_end
            ).count()
            
            addresses_count = Address.query.filter(
                Address.created_at >= day_start,
                Address.created_at < day_end
            ).count()
            
            transactions_count = Transaction.query.filter(
                Transaction.timestamp >= day_start,
                Transaction.timestamp < day_end
            ).count()
            
            activity_data.append({
                'date': day_start.strftime('%Y-%m-%d'),
                'entities': entities_count,
                'addresses': addresses_count,
                'transactions': transactions_count
            })
        
        activity_data.reverse()  # Show oldest to newest
        
        # Top risky entities
        top_risky_entities = Entity.query.order_by(Entity.risk_score.desc()).limit(5).all()
        
        # Blockchain distribution
        blockchain_stats = db.session.query(
            Address.blockchain,
            db.func.count(Address.id).label('count')
        ).group_by(Address.blockchain).all()
        
        return jsonify({
            'total_entities': total_entities,
            'total_addresses': total_addresses,
            'total_transactions': total_transactions,
            'risk_distribution': {
                'high': high_risk_entities,
                'medium': medium_risk_entities,
                'low': low_risk_entities
            },
            'entity_type_distribution': [
                {'type': stat[0], 'count': stat[1]} for stat in entity_type_stats
            ],
            'blockchain_distribution': [
                {'blockchain': stat[0], 'count': stat[1]} for stat in blockchain_stats
            ],
            'recent_activity': {
                'entities': recent_entities,
                'addresses': recent_addresses,
                'transactions': recent_transactions
            },
            'activity_over_time': activity_data,
            'top_risky_entities': [entity.to_dict() for entity in top_risky_entities]
        })
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@api_bp.route('/export', methods=['GET'])
@jwt_required()
def export_data():
    try:
        export_type = request.args.get('type', 'entities')
        format_type = request.args.get('format', 'json')
        include_related = request.args.get('include_related', 'false').lower() == 'true'
        
        if export_type == 'entities':
            data = [entity.to_dict() for entity in Entity.query.all()]
            if include_related:
                for item in data:
                    entity_id = item['id']
                    addresses = Address.query.filter_by(entity_id=entity_id).all()
                    item['addresses'] = [addr.to_dict() for addr in addresses]
                    
        elif export_type == 'addresses':
            data = [address.to_dict() for address in Address.query.all()]
            
        elif export_type == 'transactions':
            data = [transaction.to_dict() for transaction in Transaction.query.all()]
            
        elif export_type == 'all':
            data = {
                'entities': [entity.to_dict() for entity in Entity.query.all()],
                'addresses': [address.to_dict() for address in Address.query.all()],
                'transactions': [transaction.to_dict() for transaction in Transaction.query.all()],
                'export_timestamp': datetime.utcnow().isoformat()
            }
        else:
            return jsonify({'error': 'Invalid export type'}), 400
        
        timestamp = datetime.utcnow().strftime("%Y%m%d_%H%M%S")
        
        if format_type == 'csv':
            if export_type == 'all':
                # Create a ZIP file with multiple CSV files
                temp_dir = tempfile.mkdtemp()
                zip_path = os.path.join(temp_dir, f'cryptointel_export_{timestamp}.zip')
                
                with zipfile.ZipFile(zip_path, 'w') as zipf:
                    for data_type, records in data.items():
                        if data_type != 'export_timestamp' and records:
                            csv_content = records_to_csv(records)
                            zipf.writestr(f'{data_type}_{timestamp}.csv', csv_content)
                
                return send_file(zip_path, as_attachment=True, 
                               download_name=f'cryptointel_export_{timestamp}.zip')
            else:
                if not data:
                    return jsonify({'error': 'No data to export'}), 400
                
                csv_content = records_to_csv(data)
                return jsonify({
                    'data': csv_content,
                    'filename': f'{export_type}_{timestamp}.csv',
                    'content_type': 'text/csv'
                })
        else:
            return jsonify({
                'data': json.dumps(data, indent=2),
                'filename': f'{export_type}_{timestamp}.json',
                'content_type': 'application/json'
            })
            
    except Exception as e:
        return jsonify({'error': str(e)}), 500

def records_to_csv(records):
    """Convert records to CSV format"""
    if not records:
        return ""
    
    output = StringIO()
    writer = csv.DictWriter(output, fieldnames=records[0].keys())
    writer.writeheader()
    writer.writerows(records)
    return output.getvalue()

@api_bp.route('/scraping_jobs', methods=['GET'])
@jwt_required()
def get_scraping_jobs():
    try:
        page = request.args.get('page', 1, type=int)
        per_page = min(request.args.get('per_page', 20, type=int), 100)
        
        jobs = ScrapingJob.query.order_by(ScrapingJob.created_at.desc()).paginate(
            page=page,
            per_page=per_page,
            error_out=False
        )
        
        return jsonify({
            'jobs': [job.to_dict() for job in jobs.items],
            'total': jobs.total,
            'pages': jobs.pages,
            'current_page': page
        })
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@api_bp.route('/search', methods=['GET'])
@jwt_required()
def search_all():
    try:
        query = sanitize_input(request.args.get('q', ''))
        if not query or len(query) < 2:
            return jsonify({'error': 'Query must be at least 2 characters'}), 400
        
        # Search entities
        entities = Entity.query.filter(
            Entity.name.contains(query) | 
            Entity.description.contains(query)
        ).limit(10).all()
        
        # Search addresses
        addresses = Address.query.filter(
            Address.address.contains(query)
        ).limit(10).all()
        
        # Search transactions
        transactions = Transaction.query.filter(
            Transaction.tx_hash.contains(query)
        ).limit(10).all()
        
        return jsonify({
            'entities': [entity.to_dict() for entity in entities],
            'addresses': [address.to_dict() for address in addresses],
            'transactions': [transaction.to_dict() for transaction in transactions],
            'query': query
        })
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@api_bp.route('/analytics/risk_trends', methods=['GET'])
@jwt_required()
def get_risk_trends():
    try:
        days = request.args.get('days', 30, type=int)
        start_date = datetime.utcnow() - timedelta(days=days)
        
        # Get risk score trends over time
        risk_trends = []
        for i in range(days):
            date = start_date + timedelta(days=i)
            day_start = date.replace(hour=0, minute=0, second=0, microsecond=0)
            day_end = day_start + timedelta(days=1)
            
            avg_risk = db.session.query(db.func.avg(Entity.risk_score)).filter(
                Entity.created_at >= day_start,
                Entity.created_at < day_end
            ).scalar() or 0
            
            high_risk_count = Entity.query.filter(
                Entity.created_at >= day_start,
                Entity.created_at < day_end,
                Entity.risk_score >= 0.7
            ).count()
            
            risk_trends.append({
                'date': day_start.strftime('%Y-%m-%d'),
                'average_risk': round(float(avg_risk), 3),
                'high_risk_count': high_risk_count
            })
        
        return jsonify({
            'risk_trends': risk_trends,
            'period_days': days
        })
    except Exception as e:
        return jsonify({'error': str(e)}), 500

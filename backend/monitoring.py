"""
System monitoring and health check utilities
"""

import psutil
import time
from datetime import datetime, timedelta
from flask import current_app
from models import db, Entity, Address, Transaction, ScrapingJob

class SystemMonitor:
    """System monitoring and health checks"""
    
    def __init__(self):
        self.start_time = time.time()
    
    def get_system_stats(self):
        """Get comprehensive system statistics"""
        try:
            # Memory usage
            memory = psutil.virtual_memory()
            
            # CPU usage
            cpu_percent = psutil.cpu_percent(interval=1)
            
            # Disk usage
            disk = psutil.disk_usage('/')
            
            # Database stats
            db_stats = self.get_database_stats()
            
            # Application uptime
            uptime_seconds = time.time() - self.start_time
            uptime = str(timedelta(seconds=int(uptime_seconds)))
            
            return {
                'system': {
                    'memory_total': f"{memory.total / (1024**3):.1f} GB",
                    'memory_used': f"{memory.used / (1024**3):.1f} GB",
                    'memory_percent': f"{memory.percent}%",
                    'cpu_percent': f"{cpu_percent}%",
                    'disk_total': f"{disk.total / (1024**3):.1f} GB",
                    'disk_used': f"{disk.used / (1024**3):.1f} GB",
                    'disk_percent': f"{disk.used / disk.total * 100:.1f}%",
                    'uptime': uptime
                },
                'database': db_stats,
                'timestamp': datetime.utcnow().isoformat()
            }
        except Exception as e:
            current_app.logger.error(f"Error getting system stats: {e}")
            return {
                'error': 'Unable to retrieve system statistics',
                'timestamp': datetime.utcnow().isoformat()
            }
    
    def get_database_stats(self):
        """Get database statistics"""
        try:
            entity_count = Entity.query.count()
            address_count = Address.query.count()
            transaction_count = Transaction.query.count()
            scraping_job_count = ScrapingJob.query.count()
            
            # Recent activity
            recent_entities = Entity.query.filter(
                Entity.created_at >= datetime.utcnow() - timedelta(days=7)
            ).count()
            
            recent_addresses = Address.query.filter(
                Address.created_at >= datetime.utcnow() - timedelta(days=7)
            ).count()
            
            return {
                'total_entities': entity_count,
                'total_addresses': address_count,
                'total_transactions': transaction_count,
                'total_scraping_jobs': scraping_job_count,
                'recent_entities_7d': recent_entities,
                'recent_addresses_7d': recent_addresses
            }
        except Exception as e:
            current_app.logger.error(f"Error getting database stats: {e}")
            return {
                'error': 'Unable to retrieve database statistics'
            }
    
    def health_check(self):
        """Comprehensive health check"""
        health_status = {
            'status': 'healthy',
            'timestamp': datetime.utcnow().isoformat(),
            'checks': {}
        }
        
        # Database connectivity
        try:
            db.session.execute('SELECT 1')
            health_status['checks']['database'] = 'healthy'
        except Exception as e:
            health_status['checks']['database'] = f'unhealthy: {str(e)}'
            health_status['status'] = 'unhealthy'
        
        # Memory usage check
        memory = psutil.virtual_memory()
        if memory.percent > 90:
            health_status['checks']['memory'] = f'warning: {memory.percent}% used'
            if health_status['status'] == 'healthy':
                health_status['status'] = 'warning'
        else:
            health_status['checks']['memory'] = 'healthy'
        
        # Disk usage check
        disk = psutil.disk_usage('/')
        disk_percent = disk.used / disk.total * 100
        if disk_percent > 90:
            health_status['checks']['disk'] = f'warning: {disk_percent:.1f}% used'
            if health_status['status'] == 'healthy':
                health_status['status'] = 'warning'
        else:
            health_status['checks']['disk'] = 'healthy'
        
        return health_status

# Global monitor instance
monitor = SystemMonitor()

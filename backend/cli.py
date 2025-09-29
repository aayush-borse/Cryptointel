"""
Command line interface for CryptoIntel management
"""

import click
import os
import secrets
from flask.cli import with_appcontext
from werkzeug.security import generate_password_hash
from models import db, User, Entity, Address
from scraper import ScraperService

@click.command()
@with_appcontext
def init_db():
    """Initialize the database with tables"""
    db.create_all()
    click.echo('Database initialized successfully.')

@click.command()
@click.option('--username', prompt='Admin username', help='Admin username')
@click.option('--password', prompt='Admin password', hide_input=True, help='Admin password')
@with_appcontext
def create_admin(username, password):
    """Create an admin user"""
    if User.query.filter_by(username=username).first():
        click.echo(f'User {username} already exists.')
        return
    
    admin_user = User(
        username=username,
        password_hash=generate_password_hash(password),
        is_admin=True
    )
    db.session.add(admin_user)
    db.session.commit()
    click.echo(f'Admin user {username} created successfully.')

@click.command()
@with_appcontext
def run_scraper():
    """Run the scraping job manually"""
    scraper = ScraperService()
    result = scraper.run_scraping_job()
    click.echo(f'Scraping completed: {result}')

@click.command()
@with_appcontext
def generate_sample_data():
    """Generate sample data for testing"""
    scraper = ScraperService()
    result = scraper.run_scraping_job()
    click.echo(f'Sample data generated: {result}')

@click.command()
@with_appcontext
def database_stats():
    """Show database statistics"""
    entity_count = Entity.query.count()
    address_count = Address.query.count()
    
    click.echo(f'Database Statistics:')
    click.echo(f'  Entities: {entity_count}')
    click.echo(f'  Addresses: {address_count}')

@click.command()
@with_appcontext
def reset_database():
    """Reset the database (WARNING: This will delete all data)"""
    if click.confirm('This will delete all data. Are you sure?'):
        db.drop_all()
        db.create_all()
        click.echo('Database reset successfully.')
    else:
        click.echo('Database reset cancelled.')

def register_commands(app):
    """Register CLI commands with Flask app"""
    app.cli.add_command(init_db)
    app.cli.add_command(create_admin)
    app.cli.add_command(run_scraper)
    app.cli.add_command(generate_sample_data)
    app.cli.add_command(database_stats)
    app.cli.add_command(reset_database)

"""initial_tables

Revision ID: 001_initial
Revises: 
Create Date: 2026-11-20 10:00:00.000000

"""
from typing import Sequence, Union
from alembic import op
import sqlalchemy as sa

revision: str = '001_initial'
down_revision: Union[str, None] = None
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None

def upgrade() -> None:
    # Users
    op.create_table(
        'users',
        sa.Column('id', sa.String(length=64), primary_key=True),
        sa.Column('role', sa.String(length=32), nullable=False),
        sa.Column('name', sa.String(length=128), nullable=False),
        sa.Column('language', sa.String(length=16), nullable=False, server_default='en'),
        sa.Column('phone_or_email', sa.String(length=128), unique=True, nullable=True),
        sa.Column('hashed_pin', sa.String(length=256), nullable=True),
        sa.Column('family_code', sa.String(length=16), unique=True, nullable=True),
        sa.Column('created_at', sa.DateTime(timezone=True), nullable=True)
    )

    # Care links
    op.create_table(
        'care_links',
        sa.Column('elder_id', sa.String(length=64), sa.ForeignKey('users.id', ondelete='CASCADE'), primary_key=True),
        sa.Column('caregiver_id', sa.String(length=64), sa.ForeignKey('users.id', ondelete='CASCADE'), primary_key=True),
        sa.Column('scope', sa.String(length=64), server_default='full'),
        sa.Column('created_at', sa.DateTime(timezone=True), nullable=True)
    )

    # Consents
    op.create_table(
        'consents',
        sa.Column('id', sa.String(length=64), primary_key=True),
        sa.Column('user_id', sa.String(length=64), sa.ForeignKey('users.id', ondelete='CASCADE'), nullable=False),
        sa.Column('version', sa.String(length=32), nullable=False),
        sa.Column('language', sa.String(length=16), nullable=False),
        sa.Column('granted_at', sa.DateTime(timezone=True), nullable=True),
        sa.Column('revoked_at', sa.DateTime(timezone=True), nullable=True)
    )

    # Sessions
    op.create_table(
        'sessions',
        sa.Column('id', sa.String(length=64), primary_key=True),
        sa.Column('user_id', sa.String(length=64), sa.ForeignKey('users.id', ondelete='CASCADE'), nullable=False),
        sa.Column('started_at', sa.DateTime(timezone=True), nullable=False),
        sa.Column('ended_at', sa.DateTime(timezone=True), nullable=True),
        sa.Column('device_info', sa.JSON(), nullable=True),
        sa.Column('app_version', sa.String(length=32), server_default='1.0.0'),
        sa.Column('is_simulated', sa.Boolean(), server_default='0'),
        sa.Column('created_at', sa.DateTime(timezone=True), nullable=True)
    )

    # Game runs
    op.create_table(
        'game_runs',
        sa.Column('id', sa.String(length=64), primary_key=True),
        sa.Column('session_id', sa.String(length=64), sa.ForeignKey('sessions.id', ondelete='CASCADE'), nullable=False),
        sa.Column('game', sa.String(length=32), nullable=False),
        sa.Column('difficulty_level', sa.Integer(), server_default='1'),
        sa.Column('started_at', sa.DateTime(timezone=True), nullable=False),
        sa.Column('ended_at', sa.DateTime(timezone=True), nullable=True)
    )

    # Trials
    op.create_table(
        'trials',
        sa.Column('id', sa.String(length=64), primary_key=True),
        sa.Column('run_id', sa.String(length=64), sa.ForeignKey('game_runs.id', ondelete='CASCADE'), nullable=False),
        sa.Column('trial_index', sa.Integer(), nullable=False),
        sa.Column('stimulus_ts', sa.Float(), nullable=False),
        sa.Column('first_touch_ts', sa.Float(), nullable=True),
        sa.Column('response_ts', sa.Float(), nullable=False),
        sa.Column('correct', sa.Boolean(), nullable=False),
        sa.Column('error_type', sa.String(length=64), nullable=True),
        sa.Column('retries', sa.Integer(), server_default='0'),
        sa.Column('pause_count_gt3s', sa.Integer(), server_default='0'),
        sa.Column('dwell_ms', sa.Integer(), server_default='0'),
        sa.Column('difficulty_level', sa.Integer(), server_default='1')
    )

    # Session features
    op.create_table(
        'session_features',
        sa.Column('session_id', sa.String(length=64), sa.ForeignKey('sessions.id', ondelete='CASCADE'), primary_key=True),
        sa.Column('feature_name', sa.String(length=64), primary_key=True),
        sa.Column('value', sa.Float(), nullable=False),
        sa.Column('quality_flag', sa.String(length=64), server_default='valid')
    )

    # Baselines
    op.create_table(
        'baselines',
        sa.Column('user_id', sa.String(length=64), sa.ForeignKey('users.id', ondelete='CASCADE'), primary_key=True),
        sa.Column('domain', sa.String(length=64), primary_key=True),
        sa.Column('model_version', sa.String(length=32), server_default='v1-learning-curve'),
        sa.Column('params', sa.JSON(), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), nullable=True)
    )

    # Domain scores
    op.create_table(
        'domain_scores',
        sa.Column('user_id', sa.String(length=64), sa.ForeignKey('users.id', ondelete='CASCADE'), primary_key=True),
        sa.Column('session_id', sa.String(length=64), sa.ForeignKey('sessions.id', ondelete='CASCADE'), primary_key=True),
        sa.Column('domain', sa.String(length=64), primary_key=True),
        sa.Column('observed', sa.Float(), nullable=False),
        sa.Column('expected', sa.Float(), nullable=False),
        sa.Column('residual_z', sa.Float(), nullable=False)
    )

    # Alerts
    op.create_table(
        'alerts',
        sa.Column('id', sa.String(length=64), primary_key=True),
        sa.Column('user_id', sa.String(length=64), sa.ForeignKey('users.id', ondelete='CASCADE'), nullable=False),
        sa.Column('domain', sa.String(length=64), nullable=False),
        sa.Column('severity', sa.String(length=32), nullable=False),
        sa.Column('reason_codes', sa.JSON(), nullable=False),
        sa.Column('explanation', sa.Text(), nullable=False),
        sa.Column('created_at', sa.DateTime(timezone=True), nullable=True),
        sa.Column('acknowledged_at', sa.DateTime(timezone=True), nullable=True)
    )

    # Memory items
    op.create_table(
        'memory_items',
        sa.Column('id', sa.String(length=64), primary_key=True),
        sa.Column('elder_id', sa.String(length=64), sa.ForeignKey('users.id', ondelete='CASCADE'), nullable=False),
        sa.Column('kind', sa.String(length=32), nullable=False),
        sa.Column('title', sa.String(length=256), nullable=False),
        sa.Column('body', sa.Text(), nullable=False),
        sa.Column('media_url', sa.String(length=512), nullable=True),
        sa.Column('remind_at', sa.DateTime(timezone=True), nullable=True),
        sa.Column('approved_by', sa.String(length=64), sa.ForeignKey('users.id', ondelete='SET NULL'), nullable=True),
        sa.Column('created_at', sa.DateTime(timezone=True), nullable=True)
    )

    # Memory embeddings
    op.create_table(
        'memory_embeddings',
        sa.Column('item_id', sa.String(length=64), sa.ForeignKey('memory_items.id', ondelete='CASCADE'), primary_key=True),
        sa.Column('embedding', sa.Text(), nullable=False)
    )

    # Audit log
    op.create_table(
        'audit_log',
        sa.Column('id', sa.String(length=64), primary_key=True),
        sa.Column('actor_id', sa.String(length=64), nullable=False),
        sa.Column('action', sa.String(length=128), nullable=False),
        sa.Column('target', sa.String(length=128), nullable=False),
        sa.Column('ts', sa.DateTime(timezone=True), nullable=True)
    )

def downgrade() -> None:
    op.drop_table('audit_log')
    op.drop_table('memory_embeddings')
    op.drop_table('memory_items')
    op.drop_table('alerts')
    op.drop_table('domain_scores')
    op.drop_table('baselines')
    op.drop_table('session_features')
    op.drop_table('trials')
    op.drop_table('game_runs')
    op.drop_table('sessions')
    op.drop_table('consents')
    op.drop_table('care_links')
    op.drop_table('users')

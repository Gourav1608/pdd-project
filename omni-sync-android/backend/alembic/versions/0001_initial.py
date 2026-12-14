"""Initial migration

Revision ID: 0001
Revises: 
Create Date: 2026-12-14

"""
from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql

# revision identifiers, used by Alembic.
revision = '0001'
down_revision = None
branch_labels = None
depends_on = None


def upgrade() -> None:
    # Create accounts table
    op.create_table(
        'accounts',
        sa.Column('id', sa.Integer(), autoincrement=True, nullable=False),
        sa.Column('account_id', sa.String(length=50), nullable=False),
        sa.Column('name', sa.String(length=100), nullable=False),
        sa.Column('type', sa.Enum('master', 'child', name='accounttype'), nullable=False),
        sa.Column('status', sa.Enum('active', 'disabled', 'pending', 'error', name='accountstatus'), nullable=False, server_default='pending'),
        sa.Column('broker', sa.String(length=50), nullable=False),
        sa.Column('broker_account_id', sa.String(length=100), nullable=False),
        sa.Column('api_key', sa.String(length=255), nullable=False),
        sa.Column('api_secret', sa.String(length=255), nullable=False),
        sa.Column('server', sa.String(length=50), nullable=True),
        sa.Column('capital', sa.Numeric(precision=18, scale=2), nullable=False),
        sa.Column('available_margin', sa.Numeric(precision=18, scale=2), nullable=False, server_default='0'),
        sa.Column('used_margin', sa.Numeric(precision=18, scale=2), nullable=False, server_default='0'),
        sa.Column('equity', sa.Numeric(precision=18, scale=2), nullable=False, server_default='0'),
        sa.Column('balance', sa.Numeric(precision=18, scale=2), nullable=False, server_default='0'),
        sa.Column('leverage', sa.Integer(), nullable=False, server_default='100'),
        sa.Column('currency', sa.String(length=3), nullable=False, server_default='USD'),
        sa.Column('max_slippage_pips', sa.Integer(), nullable=False, server_default='3'),
        sa.Column('min_lot_size', sa.Numeric(precision=10, scale=2), nullable=False, server_default='0.01'),
        sa.Column('lot_step', sa.Numeric(precision=10, scale=2), nullable=False, server_default='0.01'),
        sa.Column('margin_buffer_percent', sa.Integer(), nullable=False, server_default='10'),
        sa.Column('max_drawdown_percent', sa.Numeric(precision=5, scale=2), nullable=True),
        sa.Column('daily_loss_limit', sa.Numeric(precision=18, scale=2), nullable=True),
        sa.Column('mirror_enabled', sa.Boolean(), nullable=False, server_default='false'),
        sa.Column('capital_ratio', sa.Numeric(precision=5, scale=2), nullable=False, server_default='100.00'),
        sa.Column('fixed_lot_size', sa.Numeric(precision=10, scale=2), nullable=True),
        sa.Column('use_fixed_lot', sa.Boolean(), nullable=False, server_default='false'),
        sa.Column('max_positions', sa.Integer(), nullable=False, server_default='100'),
        sa.Column('allowed_symbols', sa.Text(), nullable=True),
        sa.Column('blocked_symbols', sa.Text(), nullable=True),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.func.now(), onupdate=sa.func.now(), nullable=False),
        sa.Column('last_sync_at', sa.DateTime(timezone=True), nullable=True),
        sa.Column('last_error', sa.Text(), nullable=True),
        sa.Column('total_trades', sa.Integer(), nullable=False, server_default='0'),
        sa.Column('total_volume', sa.Numeric(precision=18, scale=2), nullable=False, server_default='0'),
        sa.Column('total_pnl', sa.Numeric(precision=18, scale=2), nullable=False, server_default='0'),
        sa.PrimaryKeyConstraint('id'),
        sa.UniqueConstraint('account_id', name='uq_accounts_account_id'),
    )
    op.create_index('ix_accounts_type_status', 'accounts', ['type', 'status'])
    op.create_index('ix_accounts_account_id', 'accounts', ['account_id'], unique=True)

    # Create orders table
    op.create_table(
        'orders',
        sa.Column('id', sa.Integer(), autoincrement=True, nullable=False),
        sa.Column('master_order_id', sa.String(length=100), nullable=False),
        sa.Column('child_order_id', sa.String(length=100), nullable=True),
        sa.Column('master_account_id', sa.Integer(), nullable=False),
        sa.Column('child_account_id', sa.Integer(), nullable=True),
        sa.Column('symbol', sa.String(length=20), nullable=False),
        sa.Column('side', sa.Enum('buy', 'sell', name='orderside'), nullable=False),
        sa.Column('type', sa.Enum('market', 'limit', 'stop', name='ordertype'), nullable=False),
        sa.Column('master_quantity', sa.Numeric(precision=18, scale=8), nullable=False),
        sa.Column('child_quantity', sa.Numeric(precision=18, scale=8), nullable=False),
        sa.Column('master_price', sa.Numeric(precision=18, scale=5), nullable=False),
        sa.Column('child_price', sa.Numeric(precision=18, scale=5), nullable=True),
        sa.Column('slippage_pips', sa.Numeric(precision=10, scale=2), nullable=True),
        sa.Column('status', sa.Enum('pending', 'filled', 'rejected', 'cancelled', 'skipped_margin', 'skipped_slippage', name='orderstatus'), nullable=False, server_default='pending'),
        sa.Column('mirror_mode', sa.Enum('live', 'simulation', name='mirrormode'), nullable=False, server_default='simulation'),
        sa.Column('executed_at', sa.DateTime(timezone=True), nullable=True),
        sa.Column('filled_at', sa.DateTime(timezone=True), nullable=True),
        sa.Column('rejected_reason', sa.Text(), nullable=True),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.func.now(), onupdate=sa.func.now(), nullable=False),
        sa.Column('capital_ratio_used', sa.Numeric(precision=5, scale=2), nullable=False, server_default='0'),
        sa.Column('margin_before', sa.Numeric(precision=18, scale=2), nullable=True),
        sa.Column('margin_after', sa.Numeric(precision=18, scale=2), nullable=True),
        sa.Column('broker_response', sa.Text(), nullable=True),
        sa.PrimaryKeyConstraint('id'),
        sa.UniqueConstraint('master_order_id', name='uq_orders_master_order_id'),
        sa.ForeignKeyConstraint(['master_account_id'], ['accounts.id'], ondelete='CASCADE'),
        sa.ForeignKeyConstraint(['child_account_id'], ['accounts.id'], ondelete='SET NULL'),
    )
    op.create_index('ix_orders_master_account_status', 'orders', ['master_account_id', 'status'])
    op.create_index('ix_orders_child_account_status', 'orders', ['child_account_id', 'status'])
    op.create_index('ix_orders_symbol_status', 'orders', ['symbol', 'status'])
    op.create_index('ix_orders_master_order_id', 'orders', ['master_order_id'], unique=True)

    # Create kill_switch_events table
    op.create_table(
        'kill_switch_events',
        sa.Column('id', sa.Integer(), autoincrement=True, nullable=False),
        sa.Column('triggered_at', sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.Column('triggered_by', sa.String(length=100), nullable=False),
        sa.Column('reason', sa.Enum('manual', 'slippage_breach', 'margin_breach', 'system_error', 'max_drawdown', name='killswitchreason'), nullable=False),
        sa.Column('description', sa.Text(), nullable=False),
        sa.Column('affected_accounts', sa.Text(), nullable=False),
        sa.Column('active_orders_cancelled', sa.Integer(), nullable=False, server_default='0'),
        sa.Column('master_account_id', sa.Integer(), nullable=True),
        sa.PrimaryKeyConstraint('id'),
        sa.ForeignKeyConstraint(['master_account_id'], ['accounts.id'], ondelete='SET NULL'),
    )

    # Create trade_logs table
    op.create_table(
        'trade_logs',
        sa.Column('id', sa.Integer(), autoincrement=True, nullable=False),
        sa.Column('order_id', sa.Integer(), nullable=False),
        sa.Column('account_id', sa.Integer(), nullable=False),
        sa.Column('account_type', sa.Enum('master', 'child', name='accounttype'), nullable=False),
        sa.Column('symbol', sa.String(length=20), nullable=False),
        sa.Column('side', sa.Enum('buy', 'sell', name='orderside'), nullable=False),
        sa.Column('quantity', sa.Numeric(precision=18, scale=8), nullable=False),
        sa.Column('price', sa.Numeric(precision=18, scale=5), nullable=False),
        sa.Column('commission', sa.Numeric(precision=18, scale=2), nullable=False, server_default='0'),
        sa.Column('swap', sa.Numeric(precision=18, scale=2), nullable=False, server_default='0'),
        sa.Column('pnl', sa.Numeric(precision=18, scale=2), nullable=False, server_default='0'),
        sa.Column('executed_at', sa.DateTime(timezone=True), nullable=False),
        sa.PrimaryKeyConstraint('id'),
        sa.UniqueConstraint('order_id', name='uq_trade_logs_order_id'),
        sa.ForeignKeyConstraint(['order_id'], ['orders.id'], ondelete='CASCADE'),
        sa.ForeignKeyConstraint(['account_id'], ['accounts.id'], ondelete='CASCADE'),
    )
    op.create_index('ix_trade_logs_account_executed', 'trade_logs', ['account_id', 'executed_at'])
    op.create_index('ix_trade_logs_symbol_executed', 'trade_logs', ['symbol', 'executed_at'])


def downgrade() -> None:
    op.drop_table('trade_logs')
    op.drop_table('kill_switch_events')
    op.drop_table('orders')
    op.drop_table('accounts')
    # Drop enums
    op.execute("DROP TYPE IF EXISTS accounttype CASCADE")
    op.execute("DROP TYPE IF EXISTS accountstatus CASCADE")
    op.execute("DROP TYPE IF EXISTS orderside CASCADE")
    op.execute("DROP TYPE IF EXISTS ordertype CASCADE")
    op.execute("DROP TYPE IF EXISTS orderstatus CASCADE")
    op.execute("DROP TYPE IF EXISTS mirrormode CASCADE")
    op.execute("DROP TYPE IF EXISTS killswitchreason CASCADE")
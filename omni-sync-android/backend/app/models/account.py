import enum
from datetime import datetime
from decimal import Decimal
from typing import Optional

from sqlalchemy import DateTime, Enum, ForeignKey, Index, Numeric, String, Text, func
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base


class AccountType(str, enum.Enum):
    MASTER = "master"
    CHILD = "child"


class AccountStatus(str, enum.Enum):
    ACTIVE = "active"
    DISABLED = "disabled"
    PENDING = "pending"
    ERROR = "error"


class MirrorMode(str, enum.Enum):
    LIVE = "live"
    SIMULATION = "simulation"


class OrderSide(str, enum.Enum):
    BUY = "buy"
    SELL = "sell"


class OrderType(str, enum.Enum):
    MARKET = "market"
    LIMIT = "limit"
    STOP = "stop"


class OrderStatus(str, enum.Enum):
    PENDING = "pending"
    FILLED = "filled"
    REJECTED = "rejected"
    CANCELLED = "cancelled"
    SKIPPED_MARGIN = "skipped_margin"
    SKIPPED_SLIPPAGE = "skipped_slippage"


class KillSwitchReason(str, enum.Enum):
    MANUAL = "manual"
    SLIPPAGE_BREACH = "slippage_breach"
    MARGIN_BREACH = "margin_breach"
    SYSTEM_ERROR = "system_error"
    MAX_DRAWDOWN = "max_drawdown"


class Account(Base):
    __tablename__ = "accounts"

    id: Mapped[int] = mapped_column(primary_key=True, autoincrement=True)
    account_id: Mapped[str] = mapped_column(String(50), unique=True, index=True)
    name: Mapped[str] = mapped_column(String(100))
    type: Mapped[AccountType] = mapped_column(Enum(AccountType, native_enum=False, length=20))
    status: Mapped[AccountStatus] = mapped_column(Enum(AccountStatus, native_enum=False, length=20), default=AccountStatus.PENDING)
    broker: Mapped[str] = mapped_column(String(50))
    broker_account_id: Mapped[str] = mapped_column(String(100))
    api_key: Mapped[str] = mapped_column(String(255))
    api_secret: Mapped[str] = mapped_column(String(255))
    server: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)

    capital: Mapped[Decimal] = mapped_column(Numeric(18, 2), default=Decimal("0"))
    available_margin: Mapped[Decimal] = mapped_column(Numeric(18, 2), default=Decimal("0"))
    used_margin: Mapped[Decimal] = mapped_column(Numeric(18, 2), default=Decimal("0"))
    equity: Mapped[Decimal] = mapped_column(Numeric(18, 2), default=Decimal("0"))
    balance: Mapped[Decimal] = mapped_column(Numeric(18, 2), default=Decimal("0"))
    leverage: Mapped[int] = mapped_column(default=100)
    currency: Mapped[str] = mapped_column(String(3), default="USD")

    max_slippage_pips: Mapped[int] = mapped_column(default=3)
    min_lot_size: Mapped[Decimal] = mapped_column(Numeric(10, 2), default=Decimal("0.01"))
    lot_step: Mapped[Decimal] = mapped_column(Numeric(10, 2), default=Decimal("0.01"))
    margin_buffer_percent: Mapped[int] = mapped_column(default=10)
    max_drawdown_percent: Mapped[Optional[Decimal]] = mapped_column(Numeric(5, 2), nullable=True)
    daily_loss_limit: Mapped[Optional[Decimal]] = mapped_column(Numeric(18, 2), nullable=True)

    mirror_enabled: Mapped[bool] = mapped_column(default=False)
    capital_ratio: Mapped[Decimal] = mapped_column(Numeric(5, 2), default=Decimal("100"))
    use_fixed_lot: Mapped[bool] = mapped_column(default=False)
    fixed_lot_size: Mapped[Optional[Decimal]] = mapped_column(Numeric(10, 2), nullable=True)
    max_positions: Mapped[int] = mapped_column(default=100)
    allowed_symbols: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    blocked_symbols: Mapped[Optional[str]] = mapped_column(Text, nullable=True)

    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())
    last_sync_at: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True), nullable=True)
    last_error: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    total_trades: Mapped[int] = mapped_column(default=0)
    total_volume: Mapped[Decimal] = mapped_column(Numeric(18, 2), default=Decimal("0"))
    total_pnl: Mapped[Decimal] = mapped_column(Numeric(18, 2), default=Decimal("0"))

    master_orders: Mapped[list["Order"]] = relationship(foreign_keys="Order.master_account_id", back_populates="master_account")
    child_orders: Mapped[list["Order"]] = relationship(foreign_keys="Order.child_account_id", back_populates="child_account")
    trade_logs: Mapped[list["TradeLog"]] = relationship(back_populates="account")
    kill_switch_events: Mapped[list["KillSwitchEvent"]] = relationship(back_populates="account")

    __table_args__ = (Index("ix_accounts_type_status", "type", "status"),)


class Order(Base):
    __tablename__ = "orders"

    id: Mapped[int] = mapped_column(primary_key=True, autoincrement=True)
    master_order_id: Mapped[str] = mapped_column(String(100), unique=True, index=True)
    child_order_id: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)
    master_account_id: Mapped[int] = mapped_column(ForeignKey("accounts.id"))
    child_account_id: Mapped[Optional[int]] = mapped_column(ForeignKey("accounts.id"), nullable=True)
    symbol: Mapped[str] = mapped_column(String(20))
    side: Mapped[OrderSide] = mapped_column(Enum(OrderSide, native_enum=False, length=10))
    type: Mapped[OrderType] = mapped_column(Enum(OrderType, native_enum=False, length=10))
    master_quantity: Mapped[Decimal] = mapped_column(Numeric(18, 8))
    child_quantity: Mapped[Decimal] = mapped_column(Numeric(18, 8), default=Decimal("0"))
    master_price: Mapped[Decimal] = mapped_column(Numeric(18, 5))
    child_price: Mapped[Optional[Decimal]] = mapped_column(Numeric(18, 5), nullable=True)
    slippage_pips: Mapped[Optional[Decimal]] = mapped_column(Numeric(10, 2), nullable=True)
    status: Mapped[OrderStatus] = mapped_column(Enum(OrderStatus, native_enum=False, length=30), default=OrderStatus.PENDING)
    mirror_mode: Mapped[MirrorMode] = mapped_column(Enum(MirrorMode, native_enum=False, length=20), default=MirrorMode.SIMULATION)
    executed_at: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True), nullable=True)
    filled_at: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True), nullable=True)
    rejected_reason: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())
    capital_ratio_used: Mapped[Decimal] = mapped_column(Numeric(5, 2), default=Decimal("0"))
    margin_before: Mapped[Optional[Decimal]] = mapped_column(Numeric(18, 2), nullable=True)
    margin_after: Mapped[Optional[Decimal]] = mapped_column(Numeric(18, 2), nullable=True)
    broker_response: Mapped[Optional[str]] = mapped_column(Text, nullable=True)

    master_account: Mapped[Account] = relationship(foreign_keys=[master_account_id], back_populates="master_orders")
    child_account: Mapped[Optional[Account]] = relationship(foreign_keys=[child_account_id], back_populates="child_orders")
    trade_log: Mapped[Optional["TradeLog"]] = relationship(back_populates="order", uselist=False)


class KillSwitchEvent(Base):
    __tablename__ = "kill_switch_events"

    id: Mapped[int] = mapped_column(primary_key=True, autoincrement=True)
    triggered_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    reset_at: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True), nullable=True)
    triggered_by: Mapped[str] = mapped_column(String(100))
    reason: Mapped[KillSwitchReason] = mapped_column(Enum(KillSwitchReason, native_enum=False, length=30))
    description: Mapped[str] = mapped_column(Text)
    affected_accounts: Mapped[str] = mapped_column(Text, default="[]")
    active_orders_cancelled: Mapped[int] = mapped_column(default=0)
    master_account_id: Mapped[Optional[int]] = mapped_column(ForeignKey("accounts.id"), nullable=True)
    account: Mapped[Optional[Account]] = relationship(back_populates="kill_switch_events")


class TradeLog(Base):
    __tablename__ = "trade_logs"

    id: Mapped[int] = mapped_column(primary_key=True, autoincrement=True)
    order_id: Mapped[int] = mapped_column(ForeignKey("orders.id"), unique=True)
    account_id: Mapped[int] = mapped_column(ForeignKey("accounts.id"))
    account_type: Mapped[AccountType] = mapped_column(Enum(AccountType, native_enum=False, length=20))
    symbol: Mapped[str] = mapped_column(String(20))
    side: Mapped[OrderSide] = mapped_column(Enum(OrderSide, native_enum=False, length=10))
    quantity: Mapped[Decimal] = mapped_column(Numeric(18, 8))
    price: Mapped[Decimal] = mapped_column(Numeric(18, 5))
    commission: Mapped[Decimal] = mapped_column(Numeric(18, 2), default=Decimal("0"))
    swap: Mapped[Decimal] = mapped_column(Numeric(18, 2), default=Decimal("0"))
    pnl: Mapped[Decimal] = mapped_column(Numeric(18, 2), default=Decimal("0"))
    executed_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())

    order: Mapped[Order] = relationship(back_populates="trade_log")
    account: Mapped[Account] = relationship(back_populates="trade_logs")

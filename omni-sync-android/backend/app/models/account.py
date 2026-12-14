import enum
from datetime import datetime
from decimal import Decimal
from typing import Optional

from sqlalchemy import (
    DateTime,
    Enum,
    ForeignKey,
    Index,
    Numeric,
    String,
    Text,
    func,
)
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
    account_id: Mapped[str] = mapped_column(String(50), unique=True, index=True, nullable=False)
    name: Mapped[str] = mapped_column(String(100), nullable=False)
    type: Mapped[AccountType] = mapped_column(Enum(AccountType), nullable=False)
    status: Mapped[AccountStatus] = mapped_column(Enum(AccountStatus), default=AccountStatus.PENDING, nullable=False)
    broker: Mapped[str] = mapped_column(String(50), nullable=False)
    broker_account_id: Mapped[str] = mapped_column(String(100), nullable=False)
    api_key: Mapped[str] = mapped_column(String(255), nullable=False)
    api_secret: Mapped[str] = mapped_column(String(255), nullable=False)
    server: Mapped[Optional[str]] = mapped_column(String(50), nullable=True)

    capital: Mapped[Decimal] = mapped_column(Numeric(18, 2), nullable=False)
    available_margin: Mapped[Decimal] = mapped_column(Numeric(18, 2), default=0)
    used_margin: Mapped[Decimal] = mapped_column(Numeric(18, 2), default=0)
    equity: Mapped[Decimal] = mapped_column(Numeric(18, 2), default=0)
    balance: Mapped[Decimal] = mapped_column(Numeric(18, 2), default=0)
    leverage: Mapped[int] = mapped_column(default=100)
    currency: Mapped[str] = mapped_column(String(3), default="USD")

    # Risk settings
    max_slippage_pips: Mapped[int] = mapped_column(default=3)
    min_lot_size: Mapped[Decimal] = mapped_column(Numeric(10, 2), default=0.01)
    lot_step: Mapped[Decimal] = mapped_column(Numeric(10, 2), default=0.01)
    margin_buffer_percent: Mapped[int] = mapped_column(default=10)
    max_drawdown_percent: Mapped[Optional[Decimal]] = mapped_column(Numeric(5, 2), nullable=True)
    daily_loss_limit: Mapped[Optional[Decimal]] = mapped_column(Numeric(18, 2), nullable=True)

    # Mirror config (for child accounts)
    mirror_enabled: Mapped[bool] = mapped_column(default=False)
    capital_ratio: Mapped[Decimal] = mapped_column(Numeric(5, 2), default=100.0)
    use_fixed_lot: Mapped[bool] = mapped_column(default=False)
    fixed_lot_size: Mapped[Optional[Decimal]] = mapped_column(Numeric(10, 2), nullable=True)
    max_positions: Mapped[int] = mapped_column(default=100)
    allowed_symbols: Mapped[Optional[str]] = mapped_column(Text, nullable=True)  # JSON array
    blocked_symbols: Mapped[Optional[str]] = mapped_column(Text, nullable=True)  # JSON array

    # Metadata
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())
    last_sync_at: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True), nullable=True)
    last_error: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    total_trades: Mapped[int] = mapped_column(default=0)
    total_volume: Mapped[Decimal] = mapped_column(Numeric(18, 2), default=0)
    total_pnl: Mapped[Decimal] = mapped_column(Numeric(18, 2), default=0)

    # Relationships
    master_orders: Mapped[list["Order"]] = relationship("Order", back_populates="master_account", foreign_keys="Order.master_account_id")
    child_orders: Mapped[list["Order"]] = relationship("Order", back_populates="child_account", foreign_keys="Order.child_account_id")
    trade_logs: Mapped[list["TradeLog"]] = relationship("TradeLog", back_populates="account")
    kill_switch_events: Mapped[list["KillSwitchEvent"]] = relationship("KillSwitchEvent", back_populates="account")

    __table_args__ = (
        Index("ix_accounts_type_status", "type", "status"),
    )


class Order(Base):
    __tablename__ = "orders"

    id: Mapped[int] = mapped_column(primary_key=True, autoincrement=True)
    master_order_id: Mapped[str] = mapped_column(String(100), unique=True, index=True, nullable=False)
    child_order_id: Mapped[Optional[str]] = mapped_column(String(100), nullable=True, index=True)
    master_account_id: Mapped[int] = mapped_column(ForeignKey("accounts.id"), nullable=False)
    child_account_id: Mapped[Optional[int]] = mapped_column(ForeignKey("accounts.id"), nullable=True)

    symbol: Mapped[str] = mapped_column(String(20), nullable=False)
    side: Mapped[OrderSide] = mapped_column(Enum(OrderSide), nullable=False)
    type: Mapped[OrderType] = mapped_column(Enum(OrderType), nullable=False)

    master_quantity: Mapped[Decimal] = mapped_column(Numeric(18, 8), nullable=False)
    child_quantity: Mapped[Decimal] = mapped_column(Numeric(18, 8), nullable=False)
    master_price: Mapped[Decimal] = mapped_column(Numeric(18, 5), nullable=False)
    child_price: Mapped[Optional[Decimal]] = mapped_column(Numeric(18, 5), nullable=True)
    slippage_pips: Mapped[Optional[Decimal]] = mapped_column(Numeric(10, 2), nullable=True)

    status: Mapped[OrderStatus] = mapped_column(Enum(OrderStatus), default=OrderStatus.PENDING, nullable=False)
    mirror_mode: Mapped[MirrorMode] = mapped_column(Enum(MirrorMode), default=MirrorMode.SIMULATION, nullable=False)

    executed_at: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True), nullable=True)
    filled_at: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True), nullable=True)
    rejected_reason: Mapped[Optional[str]] = mapped_column(Text, nullable=True)

    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())

    # Metadata
    capital_ratio_used: Mapped[Decimal] = mapped_column(Numeric(5, 2), default=0)
    margin_before: Mapped[Optional[Decimal]] = mapped_column(Numeric(18, 2), nullable=True)
    margin_after: Mapped[Optional[Decimal]] = mapped_column(Numeric(18, 2), nullable=True)
    broker_response: Mapped[Optional[str]] = mapped_column(Text, nullable=True)

    # Relationships
    master_account: Mapped["Account"] = relationship("Account", back_populates="master_orders", foreign_keys=[master_account_id])
    child_account: Mapped[Optional["Account"]] = relationship("Account", back_populates="child_orders", foreign_keys=[child_account_id])
    trade_log: Mapped[Optional["TradeLog"]] = relationship("TradeLog", back_populates="order", uselist=False)

    __table_args__ = (
        Index("ix_orders_master_account_status", "master_account_id", "status"),
        Index("ix_orders_child_account_status", "child_account_id", "status"),
        Index("ix_orders_symbol_status", "symbol", "status"),
    )


class KillSwitchEvent(Base):
    __tablename__ = "kill_switch_events"

    id: Mapped[int] = mapped_column(primary_key=True, autoincrement=True)
    triggered_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    triggered_by: Mapped[str] = mapped_column(String(100), nullable=False)
    reason: Mapped[KillSwitchReason] = mapped_column(Enum(KillSwitchReason), nullable=False)
    description: Mapped[str] = mapped_column(Text, nullable=False)
    affected_accounts: Mapped[str] = mapped_column(Text, nullable=False)  # JSON array
    active_orders_cancelled: Mapped[int] = mapped_column(default=0)
    master_account_id: Mapped[Optional[int]] = mapped_column(ForeignKey("accounts.id"), nullable=True)

    # Relationships
    account: Mapped[Optional["Account"]] = relationship("Account", back_populates="kill_switch_events")


class TradeLog(Base):
    __tablename__ = "trade_logs"

    id: Mapped[int] = mapped_column(primary_key=True, autoincrement=True)
    order_id: Mapped[int] = mapped_column(ForeignKey("orders.id"), unique=True, nullable=False)
    account_id: Mapped[int] = mapped_column(ForeignKey("accounts.id"), nullable=False)
    account_type: Mapped[AccountType] = mapped_column(Enum(AccountType), nullable=False)

    symbol: Mapped[str] = mapped_column(String(20), nullable=False)
    side: Mapped[OrderSide] = mapped_column(Enum(OrderSide), nullable=False)
    quantity: Mapped[Decimal] = mapped_column(Numeric(18, 8), nullable=False)
    price: Mapped[Decimal] = mapped_column(Numeric(18, 5), nullable=False)
    commission: Mapped[Decimal] = mapped_column(Numeric(18, 2), default=0)
    swap: Mapped[Decimal] = mapped_column(Numeric(18, 2), default=0)
    pnl: Mapped[Decimal] = mapped_column(Numeric(18, 2), default=0)
    executed_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False)

    # Relationships
    order: Mapped["Order"] = relationship("Order", back_populates="trade_log")
    account: Mapped["Account"] = relationship("Account", back_populates="trade_logs")

    __table_args__ = (
        Index("ix_trade_logs_account_executed", "account_id", "executed_at"),
        Index("ix_trade_logs_symbol_executed", "symbol", "executed_at"),
    )
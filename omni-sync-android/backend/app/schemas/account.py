from datetime import datetime
from decimal import Decimal
from typing import Optional, List
from pydantic import BaseModel, Field, field_validator
from enum import Enum


class AccountType(str, Enum):
    MASTER = "master"
    CHILD = "child"


class AccountStatus(str, Enum):
    ACTIVE = "active"
    DISABLED = "disabled"
    PENDING = "pending"
    ERROR = "error"


class MirrorMode(str, Enum):
    LIVE = "live"
    SIMULATION = "simulation"


class OrderSide(str, Enum):
    BUY = "buy"
    SELL = "sell"


class OrderType(str, Enum):
    MARKET = "market"
    LIMIT = "limit"
    STOP = "stop"


class OrderStatus(str, Enum):
    PENDING = "pending"
    FILLED = "filled"
    REJECTED = "rejected"
    CANCELLED = "cancelled"
    SKIPPED_MARGIN = "skipped_margin"
    SKIPPED_SLIPPAGE = "skipped_slippage"


class KillSwitchReason(str, Enum):
    MANUAL = "manual"
    SLIPPAGE_BREACH = "slippage_breach"
    MARGIN_BREACH = "margin_breach"
    SYSTEM_ERROR = "system_error"
    MAX_DRAWDOWN = "max_drawdown"


class RiskSettingsBase(BaseModel):
    max_slippage_pips: int = Field(default=3, ge=0, le=100)
    min_lot_size: Decimal = Field(default=Decimal("0.01"), ge=Decimal("0.01"), le=Decimal("10"))
    lot_step: Decimal = Field(default=Decimal("0.01"), ge=Decimal("0.01"), le=Decimal("1"))
    margin_buffer_percent: int = Field(default=10, ge=0, le=100)
    max_drawdown_percent: Optional[Decimal] = Field(default=None, ge=0, le=100)
    daily_loss_limit: Optional[Decimal] = Field(default=None, ge=0)


class MirrorConfigBase(BaseModel):
    is_enabled: bool = False
    capital_ratio: Decimal = Field(default=Decimal("100"), ge=0, le=100)
    fixed_lot_size: Optional[Decimal] = Field(default=None, ge=Decimal("0.01"))
    use_fixed_lot: bool = False
    max_positions: int = Field(default=100, ge=1, le=1000)
    allowed_symbols: Optional[List[str]] = None
    blocked_symbols: Optional[List[str]] = None


class ApiCredentialsBase(BaseModel):
    api_key: str = Field(..., min_length=10)
    api_secret: str = Field(..., min_length=10)
    server: Optional[str] = None


class AccountBase(BaseModel):
    account_id: str = Field(..., min_length=1, max_length=50, pattern=r"^[A-Z0-9_-]+$")
    name: str = Field(..., min_length=1, max_length=100)
    type: AccountType
    broker: str = Field(..., min_length=1, max_length=50)
    broker_account_id: str = Field(..., min_length=1, max_length=100)
    api_credentials: ApiCredentialsBase
    capital: Decimal = Field(..., gt=0, le=1_000_000_000)
    leverage: Optional[int] = Field(default=100, ge=1, le=1000)
    currency: str = Field(default="USD", min_length=3, max_length=3)
    risk_settings: Optional[RiskSettingsBase] = None
    mirror_config: Optional[MirrorConfigBase] = None


class CreateAccountRequest(AccountBase):
    pass


class UpdateAccountRequest(BaseModel):
    name: Optional[str] = Field(default=None, min_length=1, max_length=100)
    status: Optional[AccountStatus] = None
    capital: Optional[Decimal] = Field(default=None, gt=0, le=1_000_000_000)
    leverage: Optional[int] = Field(default=None, ge=1, le=1000)
    risk_settings: Optional[RiskSettingsBase] = None
    mirror_config: Optional[MirrorConfigBase] = None
    api_credentials: Optional[ApiCredentialsBase] = None


class AccountResponse(AccountBase):
    id: int
    account_id: str
    name: str
    type: AccountType
    status: AccountStatus
    broker: str
    broker_account_id: str
    capital: Decimal
    available_margin: Decimal
    used_margin: Decimal
    equity: Decimal
    balance: Decimal
    leverage: int
    currency: str
    risk_settings: RiskSettingsBase
    mirror_config: MirrorConfigBase
    created_at: datetime
    updated_at: datetime
    last_sync_at: Optional[datetime] = None
    last_error: Optional[str] = None
    total_trades: int
    total_volume: Decimal
    total_pnl: Decimal

    class Config:
        from_attributes = True


class PaginatedAccountsResponse(BaseModel):
    success: bool
    data: List[AccountResponse]
    error: Optional[str] = None
    pagination: dict


class AccountBalanceUpdate(BaseModel):
    balance: Decimal
    equity: Decimal
    available_margin: Decimal
    used_margin: Decimal


class AccountBalanceResponse(BaseModel):
    success: bool
    data: Optional[AccountResponse] = None
    error: Optional[str] = None
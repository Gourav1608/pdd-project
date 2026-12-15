from datetime import datetime
from decimal import Decimal
from enum import Enum
from typing import Optional

from pydantic import BaseModel, ConfigDict, Field


class AccountType(str, Enum):
    MASTER = "master"
    CHILD = "child"


class AccountStatus(str, Enum):
    ACTIVE = "active"
    DISABLED = "disabled"
    PENDING = "pending"
    ERROR = "error"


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
    allowed_symbols: Optional[list[str]] = None
    blocked_symbols: Optional[list[str]] = None


class ApiCredentialsBase(BaseModel):
    api_key: str = Field(..., min_length=10)
    api_secret: str = Field(..., min_length=10)
    server: Optional[str] = None


class CreateAccountRequest(BaseModel):
    account_id: str = Field(..., min_length=1, max_length=50, pattern=r"^[A-Z0-9_-]+$")
    name: str = Field(..., min_length=1, max_length=100)
    type: AccountType
    broker: str = Field(..., min_length=1, max_length=50)
    broker_account_id: str = Field(..., min_length=1, max_length=100)
    api_credentials: ApiCredentialsBase
    capital: Decimal = Field(..., gt=0, le=1_000_000_000)
    leverage: int = Field(default=100, ge=1, le=1000)
    currency: str = Field(default="USD", min_length=3, max_length=3)
    risk_settings: RiskSettingsBase = Field(default_factory=RiskSettingsBase)
    mirror_config: MirrorConfigBase = Field(default_factory=MirrorConfigBase)


class UpdateAccountRequest(BaseModel):
    name: Optional[str] = Field(default=None, min_length=1, max_length=100)
    status: Optional[AccountStatus] = None
    capital: Optional[Decimal] = Field(default=None, gt=0, le=1_000_000_000)
    leverage: Optional[int] = Field(default=None, ge=1, le=1000)
    risk_settings: Optional[RiskSettingsBase] = None
    mirror_config: Optional[MirrorConfigBase] = None
    api_credentials: Optional[ApiCredentialsBase] = None


class AccountResponse(BaseModel):
    """Public account payload. Broker secrets are intentionally never returned."""

    model_config = ConfigDict(from_attributes=True)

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


class AccountSummary(BaseModel):
    id: int
    account_id: str
    name: str
    type: AccountType
    status: AccountStatus


class Pagination(BaseModel):
    page: int
    limit: int
    total: int
    total_pages: int


class PaginatedAccountsResponse(BaseModel):
    success: bool
    data: list[AccountResponse]
    error: Optional[str] = None
    pagination: Pagination


class AccountBalanceUpdate(BaseModel):
    balance: Decimal
    equity: Decimal
    available_margin: Decimal
    used_margin: Decimal


class AccountBalanceResponse(BaseModel):
    success: bool
    data: Optional[AccountResponse] = None
    error: Optional[str] = None

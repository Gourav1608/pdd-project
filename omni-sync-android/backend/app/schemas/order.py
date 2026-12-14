from datetime import datetime
from decimal import Decimal
from typing import Optional, List
from pydantic import BaseModel, Field
from enum import Enum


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


class MasterOrderInput(BaseModel):
    master_order_id: str = Field(..., min_length=1, max_length=100)
    master_account_id: str = Field(..., min_length=1, max_length=50)
    symbol: str = Field(..., min_length=1, max_length=20)
    side: OrderSide
    type: OrderType
    quantity: Decimal = Field(..., gt=0)
    price: Decimal = Field(..., gt=0)
    mirror_mode: MirrorMode = MirrorMode.SIMULATION


class ChildOrderResult(BaseModel):
    child_account_id: str
    success: bool
    order_id: Optional[str] = None
    child_order_id: Optional[str] = None
    quantity: Decimal
    price: Optional[Decimal] = None
    status: str
    error: Optional[str] = None
    slippage_pips: Optional[float] = None


class SimulationResult(BaseModel):
    master_order: dict
    child_accounts: List[dict]
    summary: dict


class OrderResponse(BaseModel):
    id: int
    master_order_id: str
    child_order_id: Optional[str] = None
    master_account_id: str
    child_account_id: Optional[str] = None
    symbol: str
    side: str
    type: str
    master_quantity: Decimal
    child_quantity: Decimal
    master_price: Decimal
    child_price: Optional[Decimal] = None
    slippage_pips: Optional[Decimal] = None
    status: str
    mirror_mode: str
    executed_at: Optional[datetime] = None
    filled_at: Optional[datetime] = None
    rejected_reason: Optional[str] = None
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


class PaginatedOrdersResponse(BaseModel):
    success: bool
    data: List[OrderResponse]
    error: Optional[str] = None
    pagination: dict


class KillSwitchStatusResponse(BaseModel):
    active: bool
    last_triggered_at: Optional[datetime] = None
    last_reason: Optional[str] = None
    last_triggered_by: Optional[str] = None
    total_activations: int


class KillSwitchTriggerRequest(BaseModel):
    triggered_by: str = Field(..., min_length=1, max_length=100)
    reason: str
    description: str = Field(..., min_length=1, max_length=500)
    master_account_id: str = Field(..., min_length=1, max_length=50)


class KillSwitchTriggerResponse(BaseModel):
    success: bool
    data: Optional[dict] = None
    error: Optional[str] = None


class KillSwitchHistoryResponse(BaseModel):
    success: bool
    data: List[dict]
    error: Optional[str] = None


class KillSwitchStatsResponse(BaseModel):
    success: bool
    data: dict
    error: Optional[str] = None
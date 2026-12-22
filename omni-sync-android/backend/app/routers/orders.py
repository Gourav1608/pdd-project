from decimal import Decimal
from typing import List, Optional
from datetime import datetime
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import select, func, or_
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.database import get_db
from app.routers.kill_switch import latest_event
from app.models.account import Account, Order, OrderStatus, OrderSide, OrderType, MirrorMode
from app.schemas.order import (
    MasterOrderInput,
    ChildOrderResult,
    SimulationResult,
    OrderResponse,
    PaginatedOrdersResponse,
)

router = APIRouter()


def calculate_child_quantity(
    master_quantity: Decimal,
    master_capital: Decimal,
    child_capital: Decimal,
    capital_ratio: Decimal,
    min_lot_size: Decimal,
    lot_step: Decimal,
    available_margin: Decimal,
    leverage: int,
    current_price: Decimal,
    symbol: str,
) -> tuple[Decimal, bool, list[str]]:
    """Calculate child quantity based on capital ratio with lot step rounding."""
    errors = []

    # Capital ratio as decimal (e.g., 100% = 1.0)
    effective_ratio = capital_ratio / Decimal("100")

    # Raw child quantity proportional to capital
    raw_quantity = master_quantity * (child_capital / master_capital) * effective_ratio

    # Round down to lot step
    stepped = int(raw_quantity / lot_step) * lot_step

    # Apply minimum lot size
    adjusted = max(stepped, min_lot_size)

    # Check margin (simplified - 1 lot = 100000 units, margin = quantity * price * contract_size / leverage)
    contract_size = Decimal("100000")
    margin_required = (adjusted * Decimal("100000") * Decimal("1")) / Decimal("100")  # simplified
    margin_with_buffer = margin_required * Decimal("1.1")  # 10% buffer

    if margin_with_buffer > available_margin:
        # Try to reduce quantity
        max_affordable = int((available_margin / Decimal("1.1")) / (Decimal("100000") * Decimal("1") / Decimal("100") / lot_step)) * lot_step
        if max_affordable >= min_lot_size:
            adjusted = max_affordable
        else:
            return Decimal("0"), False, ["Insufficient margin"]

    if adjusted < min_lot_size:
        return Decimal("0"), False, ["Adjusted quantity below minimum lot size"]

    return adjusted, True, []


@router.post("/simulate", response_model=SimulationResult)
async def simulate_order(data: MasterOrderInput, db: AsyncSession = Depends(get_db)):
    # Get master account
    master_account = await db.execute(
        select(Account).where(Account.account_id == data.master_account_id.upper())
    )
    master = master_account.scalar_one_or_none()
    if not master:
        raise HTTPException(404, "Master account not found")

    # Get active child accounts with mirroring enabled
    children_result = await db.execute(
        select(Account).where(
            Account.type == "child",
            Account.status == "active",
            Account.mirror_enabled == True,
        )
    )
    children = children_result.scalars().all()

    current_price = Decimal(str(1.08))  # In production, fetch from price feed

    child_results = []
    for child in children:
        if not child.mirror_enabled or child.status != "active":
            child_results.append({
                "account_id": child.account_id,
                "account_name": child.name,
                "capital_ratio": float(child.capital_ratio),
                "calculated_quantity": 0,
                "margin_required": 0,
                "available_margin": float(child.available_margin),
                "would_execute": False,
                "rejection_reason": "Mirroring disabled or account inactive",
                "estimated_slippage_pips": 0,
            })
            continue

        qty, valid, errors = calculate_child_quantity(
            master_quantity=data.quantity,
            master_capital=master.capital,
            child_capital=child.capital,
            capital_ratio=child.capital_ratio,
            min_lot_size=child.min_lot_size,
            lot_step=child.lot_step,
            available_margin=child.available_margin,
            leverage=child.leverage,
            current_price=Decimal(str(data.price)),
            symbol=data.symbol,
        )

        would_execute = valid and qty > 0
        rejection_reason = "; ".join(errors) if not valid else None

        child_results.append({
            "account_id": child.account_id,
            "account_name": child.name,
            "capital_ratio": float(child.capital_ratio),
            "calculated_quantity": float(qty),
            "margin_required": 0,  # simplified
            "available_margin": float(child.available_margin),
            "would_execute": would_execute,
            "rejection_reason": rejection_reason,
            "estimated_slippage_pips": 0.5,  # simulated
        })

    would_execute_count = sum(1 for c in child_results if c["would_execute"])
    would_reject_count = len(child_results) - would_execute_count
    total_volume = sum(c["calculated_quantity"] for c in child_results)
    total_margin = sum(c["margin_required"] for c in child_results)

    return SimulationResult(
        master_order={
            "symbol": data.symbol,
            "side": data.side.value,
            "quantity": float(data.quantity),
            "price": float(data.price),
        },
        child_accounts=child_results,
        summary={
            "total_children": len(child_results),
            "would_execute": would_execute_count,
            "would_reject": would_reject_count,
            "total_volume": total_volume,
            "total_margin_required": total_margin,
        },
    )


@router.post("/mirror", response_model=dict)
async def process_master_order(data: MasterOrderInput, db: AsyncSession = Depends(get_db)):
    latest = await latest_event(db)
    if latest and latest.reset_at is None:
        raise HTTPException(409, "Kill switch is active")
    master_account = await db.execute(
        select(Account).where(Account.account_id == data.master_account_id.upper())
    )
    master = master_account.scalar_one_or_none()
    if not master:
        raise HTTPException(404, "Master account not found")

    children_result = await db.execute(
        select(Account).where(
            Account.type == "child",
            Account.status == "active",
            Account.mirror_enabled == True,
        )
    )
    children = children_result.scalars().all()

    # Create master order
    master_order = Order(
        master_order_id=data.master_order_id,
        master_account_id=master.id,
        symbol=data.symbol,
        side=data.side,
        type=data.type,
        master_quantity=data.quantity,
        child_quantity=Decimal("0"),
        master_price=data.price,
        status=OrderStatus.PENDING,
        mirror_mode=data.mirror_mode,
    )
    db.add(master_order)
    await db.flush()

    current_price = Decimal(str(data.price))
    child_results = []

    for child in children:
        if not child.mirror_enabled or child.status != "active":
            child_results.append(ChildOrderResult(
                child_account_id=child.account_id,
                success=False,
                quantity=Decimal("0"),
                status=OrderStatus.SKIPPED_MARGIN.value,
                error="Mirroring disabled or account inactive",
            ))
            continue

        qty, valid, errors = calculate_child_quantity(
            master_quantity=data.quantity,
            master_capital=master.capital,
            child_capital=child.capital,
            capital_ratio=child.capital_ratio,
            min_lot_size=child.min_lot_size,
            lot_step=child.lot_step,
            available_margin=child.available_margin,
            leverage=child.leverage,
            current_price=current_price,
            symbol=data.symbol,
        )

        if not valid or qty <= 0:
            child_results.append(ChildOrderResult(
                child_account_id=child.account_id,
                success=False,
                quantity=Decimal("0"),
                status=OrderStatus.REJECTED.value,
                error="; ".join(errors),
            ))
            continue

        # Create child order
        child_order = Order(
            master_order_id=data.master_order_id,
            master_account_id=master.id,
            child_account_id=child.id,
            symbol=data.symbol,
            side=data.side,
            type=data.type,
            master_quantity=data.quantity,
            child_quantity=qty,
            master_price=data.price,
            child_price=current_price,
            status=OrderStatus.FILLED,  # Simulated
            mirror_mode=data.mirror_mode,
            filled_at=datetime.utcnow(),
        )
        db.add(child_order)
        child_results.append(ChildOrderResult(
            child_account_id=child.account_id,
            success=True,
            order_id=str(master_order.id),
            child_order_id=str(child_order.id),
            quantity=qty,
            price=current_price,
            status=OrderStatus.FILLED.value,
            slippage_pips=0.5,
        ))

    await db.commit()

    return {
        "success": True,
        "data": {
            "master_order": {
                "master_order_id": master_order.master_order_id,
                "status": master_order.status.value,
            },
            "child_results": [c.model_dump() for c in child_results],
        },
    }


@router.get("", response_model=PaginatedOrdersResponse)
async def list_orders(
    page: int = Query(1, ge=1),
    limit: int = Query(20, ge=1, le=100),
    master_account_id: Optional[str] = Query(None),
    child_account_id: Optional[str] = Query(None),
    status: Optional[str] = Query(None),
    mirror_mode: Optional[str] = Query(None),
    db: AsyncSession = Depends(get_db),
):
    query = select(Order).options(selectinload(Order.master_account), selectinload(Order.child_account))

    if master_account_id:
        query = query.where(Order.master_account_id == master_account_id)
    if child_account_id:
        query = query.where(Order.child_account_id == child_account_id)
    if status:
        query = query.where(Order.status == OrderStatus(status))
    if mirror_mode:
        query = query.where(Order.mirror_mode == MirrorMode(mirror_mode))

    # Count
    count_query = select(func.count()).select_from(query.subquery())
    total = await db.scalar(count_query)

    # Sort
    query = query.order_by(Order.created_at.desc(), Order.id.desc())

    # Paginate
    offset = (page - 1) * limit
    query = query.offset(offset).limit(limit)

    result = await db.execute(query)
    orders = result.scalars().all()

    data = [
        OrderResponse(
            id=o.id,
            master_order_id=o.master_order_id,
            child_order_id=o.child_order_id,
            master_account_id=o.master_account.account_id,
            child_account_id=o.child_account.account_id if o.child_account else None,
            symbol=o.symbol,
            side=o.side.value,
            type=o.type.value,
            master_quantity=o.master_quantity,
            child_quantity=o.child_quantity,
            master_price=o.master_price,
            child_price=o.child_price,
            slippage_pips=o.slippage_pips,
            status=o.status.value,
            mirror_mode=o.mirror_mode.value,
            executed_at=o.executed_at,
            filled_at=o.filled_at,
            rejected_reason=o.rejected_reason,
            created_at=o.created_at,
            updated_at=o.updated_at,
        )
        for o in orders
    ]

    total_pages = (total + limit - 1) // limit
    return PaginatedOrdersResponse(
        success=True,
        data=data,
        pagination={"page": page, "limit": limit, "total": total, "total_pages": total_pages},
    )


@router.get("/{order_id}", response_model=dict)
async def get_order(order_id: int, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Order).where(Order.id == order_id))
    order = result.scalar_one_or_none()
    if not order:
        raise HTTPException(404, "Order not found")
    return {"success": True, "data": order}
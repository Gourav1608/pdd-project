from decimal import Decimal
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import select, func, or_
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.database import get_db
from app.models.account import Account, AccountType, AccountStatus
from app.schemas.account import (
    CreateAccountRequest,
    UpdateAccountRequest,
    AccountResponse,
    PaginatedAccountsResponse,
    AccountBalanceUpdate,
    AccountBalanceResponse,
)

router = APIRouter()


def apply_filters(query, filters: dict):
    if filters.get("type"):
        query = query.where(Account.type == AccountType(filters["type"]))
    if filters.get("status"):
        query = query.where(Account.status == AccountStatus(filters["status"]))
    if filters.get("broker"):
        query = query.where(Account.broker.ilike(f"%{filters['broker']}%"))
    if filters.get("search"):
        search = f"%{filters['search']}%"
        query = query.where(
            or_(
                Account.account_id.ilike(search),
                Account.name.ilike(search),
                Account.broker.ilike(search),
            )
        )
    return query


@router.get("", response_model=PaginatedAccountsResponse)
async def list_accounts(
    page: int = Query(1, ge=1),
    limit: int = Query(20, ge=1, le=100),
    type: Optional[str] = Query(None),
    status: Optional[str] = Query(None),
    broker: Optional[str] = Query(None),
    search: Optional[str] = Query(None),
    sort_by: str = Query("created_at"),
    sort_order: str = Query("desc"),
    db: AsyncSession = Depends(get_db),
):
    filters = {
        "type": type,
        "status": status,
        "broker": broker,
        "search": search,
    }

    query = select(Account).options(selectinload(Account.master_orders))
    query = apply_filters(query, filters)

    # Count total
    count_query = select(func.count()).select_from(query.subquery())
    total = await db.scalar(count_query)

    # Sorting
    sort_column = getattr(Account, sort_by, Account.created_at)
    if sort_order.lower() == "desc":
        query = query.order_by(sort_column.desc())
    else:
        query = query.order_by(sort_column.asc())

    # Pagination
    offset = (page - 1) * limit
    query = query.offset(offset).limit(limit)

    result = await db.execute(query)
    accounts = result.scalars().all()

    data = [
        AccountResponse(
            id=acc.id,
            account_id=acc.account_id,
            name=acc.name,
            type=acc.type,
            status=acc.status,
            broker=acc.broker,
            broker_account_id=acc.broker_account_id,
            capital=acc.capital,
            available_margin=acc.available_margin,
            used_margin=acc.used_margin,
            equity=acc.equity,
            balance=acc.balance,
            leverage=acc.leverage,
            currency=acc.currency,
            risk_settings={
                "max_slippage_pips": acc.max_slippage_pips,
                "min_lot_size": float(acc.min_lot_size),
                "lot_step": float(acc.lot_step),
                "margin_buffer_percent": acc.margin_buffer_percent,
                "max_drawdown_percent": float(acc.max_drawdown_percent) if acc.max_drawdown_percent else None,
                "daily_loss_limit": float(acc.daily_loss_limit) if acc.daily_loss_limit else None,
            },
            mirror_config={
                "is_enabled": acc.mirror_enabled,
                "capital_ratio": float(acc.capital_ratio),
                "fixed_lot_size": float(acc.fixed_lot_size) if acc.fixed_lot_size else None,
                "use_fixed_lot": acc.use_fixed_lot,
                "max_positions": acc.max_positions,
                "allowed_symbols": acc.allowed_symbols.split(",") if acc.allowed_symbols else [],
                "blocked_symbols": acc.blocked_symbols.split(",") if acc.blocked_symbols else [],
            },
            created_at=acc.created_at,
            updated_at=acc.updated_at,
            last_sync_at=acc.last_sync_at,
            last_error=acc.last_error,
            total_trades=acc.total_trades,
            total_volume=acc.total_volume,
            total_pnl=acc.total_pnl,
        )
        for acc in accounts
    ]

    total_pages = (total + limit - 1) // limit
    return PaginatedAccountsResponse(
        success=True,
        data=data,
        pagination={
            "page": page,
            "limit": limit,
            "total": total,
            "total_pages": total_pages,
        },
    )


@router.post("", response_model=dict, status_code=status.HTTP_201_CREATED)
async def create_account(data: CreateAccountRequest, db: AsyncSession = Depends(get_db)):
    # Check for duplicate account_id
    existing = await db.execute(select(Account).where(Account.account_id == data.account_id.upper()))
    if existing.scalar_one_or_none():
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Account ID already exists",
        )

    account = Account(
        account_id=data.account_id.upper(),
        name=data.name,
        type=data.type,
        status=AccountStatus.PENDING,
        broker=data.broker,
        broker_account_id=data.broker_account_id,
        api_key=data.api_credentials.api_key,
        api_secret=data.api_credentials.api_secret,
        server=data.api_credentials.server,
        capital=data.capital,
        leverage=data.leverage or 100,
        currency=data.currency,
    )

    if data.risk_settings:
        account.max_slippage_pips = data.risk_settings.max_slippage_pips
        account.min_lot_size = data.risk_settings.min_lot_size
        account.lot_step = data.risk_settings.lot_step
        account.margin_buffer_percent = data.risk_settings.margin_buffer_percent
        account.max_drawdown_percent = data.risk_settings.max_drawdown_percent
        account.daily_loss_limit = data.risk_settings.daily_loss_limit

    if data.mirror_config:
        account.mirror_enabled = data.mirror_config.is_enabled
        account.capital_ratio = data.mirror_config.capital_ratio
        account.fixed_lot_size = data.mirror_config.fixed_lot_size
        account.use_fixed_lot = data.mirror_config.use_fixed_lot
        account.max_positions = data.mirror_config.max_positions
        account.allowed_symbols = ",".join(data.mirror_config.allowed_symbols) if data.mirror_config.allowed_symbols else None
        account.blocked_symbols = ",".join(data.mirror_config.blocked_symbols) if data.mirror_config.blocked_symbols else None

    db.add(account)
    await db.commit()
    await db.refresh(account)

    return {
        "success": True,
        "data": {
            "id": account.id,
            "account_id": account.account_id,
            "name": account.name,
            "type": account.type.value,
            "status": account.status.value,
        },
    }


@router.get("/{account_id}", response_model=dict)
async def get_account(account_id: str, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Account).where(Account.account_id == account_id.upper()))
    account = result.scalar_one_or_none()
    if not account:
        raise HTTPException(status_code=404, detail="Account not found")

    return {"success": True, "data": account}


@router.patch("/{account_id}", response_model=dict)
async def update_account(account_id: str, data: UpdateAccountRequest, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Account).where(Account.account_id == account_id.upper()))
    account = result.scalar_one_or_none()
    if not account:
        raise HTTPException(status_code=404, detail="Account not found")

    if data.name is not None:
        account.name = data.name
    if data.status is not None:
        account.status = data.status
    if data.capital is not None:
        account.capital = data.capital
    if data.leverage is not None:
        account.leverage = data.leverage

    if data.risk_settings:
        account.max_slippage_pips = data.risk_settings.max_slippage_pips
        account.min_lot_size = data.risk_settings.min_lot_size
        account.lot_step = data.risk_settings.lot_step
        account.margin_buffer_percent = data.risk_settings.margin_buffer_percent
        account.max_drawdown_percent = data.risk_settings.max_drawdown_percent
        account.daily_loss_limit = data.risk_settings.daily_loss_limit

    if data.mirror_config:
        account.mirror_enabled = data.mirror_config.is_enabled
        account.capital_ratio = data.mirror_config.capital_ratio
        account.fixed_lot_size = data.mirror_config.fixed_lot_size
        account.use_fixed_lot = data.mirror_config.use_fixed_lot
        account.max_positions = data.mirror_config.max_positions
        account.allowed_symbols = ",".join(data.mirror_config.allowed_symbols) if data.mirror_config.allowed_symbols else None
        account.blocked_symbols = ",".join(data.mirror_config.blocked_symbols) if data.mirror_config.blocked_symbols else None

    if data.api_credentials:
        account.api_key = data.api_credentials.api_key
        account.api_secret = data.api_credentials.api_secret
        account.server = data.api_credentials.server

    await db.commit()
    await db.refresh(account)

    return {"success": True, "data": {"account_id": account.account_id}}


@router.delete("/{account_id}", response_model=dict)
async def delete_account(account_id: str, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Account).where(Account.account_id == account_id.upper()))
    account = result.scalar_one_or_none()
    if not account:
        raise HTTPException(status_code=404, detail="Account not found")

    await db.delete(account)
    await db.commit()
    return {"success": True, "message": "Account deleted"}


@router.post("/{account_id}/balance", response_model=dict)
async def update_balance(account_id: str, data: dict, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Account).where(Account.account_id == account_id.upper()))
    account = result.scalar_one_or_none()
    if not account:
        raise HTTPException(status_code=404, detail="Account not found")

    account.balance = Decimal(str(data.get("balance", account.balance)))
    account.equity = Decimal(str(data.get("equity", account.equity)))
    account.available_margin = Decimal(str(data.get("available_margin", account.available_margin)))
    account.used_margin = Decimal(str(data.get("used_margin", account.used_margin)))

    await db.commit()
    return {"success": True, "message": "Balance updated"}
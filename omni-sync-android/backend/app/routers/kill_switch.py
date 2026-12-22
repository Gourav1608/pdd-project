import json
from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.models.account import Account, KillSwitchEvent, KillSwitchReason, Order, OrderStatus
from app.schemas.order import (
    KillSwitchHistoryResponse,
    KillSwitchStatsResponse,
    KillSwitchStatusResponse,
    KillSwitchTriggerRequest,
    KillSwitchTriggerResponse,
)

router = APIRouter()


async def latest_event(db: AsyncSession) -> KillSwitchEvent | None:
    return await db.scalar(select(KillSwitchEvent).order_by(KillSwitchEvent.triggered_at.desc(), KillSwitchEvent.id.desc()).limit(1))


@router.get("/status", response_model=KillSwitchStatusResponse)
async def get_kill_switch_status(db: AsyncSession = Depends(get_db)):
    events = await db.scalars(select(KillSwitchEvent).order_by(KillSwitchEvent.triggered_at.desc(), KillSwitchEvent.id.desc()))
    all_events = list(events)
    latest = all_events[0] if all_events else None
    active = False
    if latest:
        active = latest.reset_at is None

    return KillSwitchStatusResponse(
        active=active,
        last_triggered_at=latest.triggered_at if latest else None,
        last_reason=latest.reason.value if latest else None,
        last_triggered_by=latest.triggered_by if latest else None,
        total_activations=len(all_events),
    )


@router.post("/trigger", response_model=KillSwitchTriggerResponse, status_code=status.HTTP_201_CREATED)
async def trigger_kill_switch(body: KillSwitchTriggerRequest, db: AsyncSession = Depends(get_db)):
    try:
        reason = KillSwitchReason(body.reason)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail="Invalid kill-switch reason") from exc

    latest = await latest_event(db)
    if latest:
        reset_at = getattr(latest, "reset_at", None)
        if reset_at is None:
            raise HTTPException(status_code=409, detail="Kill switch is already active")

    pending_orders = await db.scalars(select(Order).where(Order.status == OrderStatus.PENDING))
    cancelled_count = 0
    for order in pending_orders:
        order.status = OrderStatus.CANCELLED
        order.rejected_reason = "Emergency kill switch"
        cancelled_count += 1

    event = KillSwitchEvent(
        triggered_by=body.triggered_by,
        reason=reason,
        description=body.description,
        affected_accounts=json.dumps([body.master_account_id]),
        active_orders_cancelled=cancelled_count,
        master_account_id=None,
    )
    db.add(event)
    await db.commit()
    await db.refresh(event)

    return KillSwitchTriggerResponse(
        success=True,
        data={
            "active": True,
            "last_triggered_at": event.triggered_at,
            "last_reason": event.reason.value,
            "last_triggered_by": event.triggered_by,
            "total_activations": await db.scalar(select(__import__('sqlalchemy').func.count()).select_from(KillSwitchEvent)) or 0,
        },
    )


@router.post("/reset", response_model=KillSwitchTriggerResponse)
async def reset_kill_switch(reset_by: str = Query(...), db: AsyncSession = Depends(get_db)):
    event = await latest_event(db)
    if not event or event.reset_at is not None:
        raise HTTPException(status_code=409, detail="Kill switch is not active")

    event.reset_at = datetime.now(timezone.utc)
    event.description = f"{event.description} | Reset by {reset_by} at {datetime.now(timezone.utc).isoformat()}"
    await db.commit()

    total = await db.scalar(select(__import__('sqlalchemy').func.count()).select_from(KillSwitchEvent)) or 0
    return KillSwitchTriggerResponse(
        success=True,
        data={
            "active": False,
            "last_triggered_at": event.triggered_at,
            "last_reason": event.reason.value,
            "last_triggered_by": reset_by,
            "total_activations": total,
        },
    )


@router.get("/history", response_model=KillSwitchHistoryResponse)
async def get_history(limit: int = Query(50, ge=1, le=200), db: AsyncSession = Depends(get_db)):
    rows = await db.scalars(select(KillSwitchEvent).order_by(KillSwitchEvent.triggered_at.desc(), KillSwitchEvent.id.desc()).limit(limit))
    events = list(rows)
    return KillSwitchHistoryResponse(
        success=True,
        data=[
            {
                "id": event.id,
                "triggered_at": event.triggered_at,
                "triggered_by": event.triggered_by,
                "reason": event.reason.value,
                "description": event.description,
                "affected_accounts": event.affected_accounts,
                "active_orders_cancelled": event.active_orders_cancelled,
            }
            for event in events
        ],
    )


@router.get("/stats", response_model=KillSwitchStatsResponse)
async def get_stats(db: AsyncSession = Depends(get_db)):
    total = await db.scalar(select(__import__('sqlalchemy').func.count()).select_from(KillSwitchEvent)) or 0
    latest = await latest_event(db)
    return KillSwitchStatsResponse(
        success=True,
        data={
            "total_activations": total,
            "currently_active": bool(latest and latest.reset_at is None),
            "last_triggered_at": latest.triggered_at if latest else None,
            "last_reason": latest.reason.value if latest else None,
        },
    )

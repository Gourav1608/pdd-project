from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import select, func
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.models.account import KillSwitchEvent, KillSwitchReason
from app.schemas.order import (
    KillSwitchStatusResponse,
    KillSwitchTriggerRequest,
    KillSwitchTriggerResponse,
    KillSwitchHistoryResponse,
    KillSwitchStatsResponse,
)

router = APIRouter()

# In-memory kill switch state (replace with Redis in production)
_kill_switch_state = {
    "active": False,
    "last_triggered_at": None,
    "last_reason": None,
    "last_triggered_by": None,
    "total_activations": 0,
}


@router.get("/status", response_model=KillSwitchStatusResponse)
async def get_kill_switch_status():
    return KillSwitchStatusResponse(**_kill_switch_state)


@router.post("/trigger", response_model=KillSwitchTriggerResponse, status_code=status.HTTP_201_CREATED)
async def trigger_kill_switch(data: KillSwitchTriggerRequest, db: AsyncSession = Depends(get_db)):
    if _kill_switch_state["active"]:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Kill switch is already active",
        )

    try:
        reason = KillSwitchReason(data.reason)
    except ValueError:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Invalid reason. Valid reasons: {[r.value for r in KillSwitchReason]}",
        )

    _kill_switch_state["active"] = True
    _kill_switch_state["last_triggered_at"] = datetime.utcnow()
    _kill_switch_state["last_reason"] = data.reason
    _kill_switch_state["last_triggered_by"] = data.triggered_by
    _kill_switch_state["total_activations"] += 1

    # Record event
    event = KillSwitchEvent(
        triggered_by=data.triggered_by,
        reason=KillSwitchReason(data.reason),
        description=data.description,
        affected_accounts=data.master_account_id,  # simplified
        active_orders_cancelled=0,  # In production, count cancelled orders
    )
    # In production, save to DB
    # db.add(event)
    # await db.commit()

    return KillSwitchTriggerResponse(
        success=True,
        data=_kill_switch_state,
    )


@router.post("/reset", response_model=KillSwitchTriggerResponse)
async def reset_kill_switch(reset_by: str = Query(...)):
    if not _kill_switch_state["active"]:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Kill switch is not active",
        )

    _kill_switch_state["active"] = False
    _kill_switch_state["last_triggered_by"] = reset_by

    return KillSwitchTriggerResponse(
        success=True,
        data=_kill_switch_state,
    )


@router.get("/history", response_model=KillSwitchHistoryResponse)
async def get_kill_switch_history(
    limit: int = Query(50, ge=1, le=200),
    db: AsyncSession = Depends(get_db),
):
    # In production, query from DB
    # result = await db.execute(
    #     select(KillSwitchEvent)
    #     .order_by(KillSwitchEvent.triggered_at.desc())
    #     .limit(limit)
    # )
    # events = result.scalars().all()
    events = []

    return KillSwitchHistoryResponse(
        success=True,
        data=[{
            "id": e.id,
            "triggered_at": e.triggered_at,
            "triggered_by": e.triggered_by,
            "reason": e.reason.value,
            "description": e.description,
            "affected_accounts": e.affected_accounts,
            "active_orders_cancelled": e.active_orders_cancelled,
        } for e in events],
    )


@router.get("/stats", response_model=KillSwitchStatsResponse)
async def get_kill_switch_stats(db: AsyncSession = Depends(get_db)):
    return KillSwitchStatsResponse(
        success=True,
        data={
            "total_activations": _kill_switch_state["total_activations"],
            "currently_active": _kill_switch_state["active"],
            "last_triggered_at": _kill_switch_state["last_triggered_at"],
            "last_reason": _kill_switch_state["last_reason"],
        },
    )
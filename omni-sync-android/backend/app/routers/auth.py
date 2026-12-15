import hashlib
from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException, Request, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.auth.security import create_access_token, create_refresh_token, decode_token, hash_password, verify_password
from app.config import get_settings
from app.database import get_db
from app.models.user import RefreshSession, User, UserRole
from app.schemas.auth import AuthUser, LoginRequest, RefreshRequest, RegisterRequest, TokenResponse

router = APIRouter()
settings = get_settings()


def public_user(user: User) -> AuthUser:
    return AuthUser(id=user.id, email=user.email, display_name=user.display_name, role=user.role.value)


async def issue_tokens(db: AsyncSession, request: Request, user: User) -> TokenResponse:
    access_token = create_access_token(str(user.id))
    refresh_token, session_id, expires_at = create_refresh_token(str(user.id))
    refresh_hash = hashlib.sha256(refresh_token.encode("utf-8")).hexdigest()

    session = RefreshSession(
        user_id=user.id,
        session_id=session_id,
        refresh_token_hash=refresh_hash,
        expires_at=expires_at,
        user_agent=request.headers.get("User-Agent"),
        ip_address=request.client.host if request.client else None,
    )
    db.add(session)
    await db.commit()

    return TokenResponse(
        access_token=access_token,
        refresh_token=refresh_token,
        expires_in=settings.ACCESS_TOKEN_EXPIRE_MINUTES * 60,
        user=public_user(user),
    )


@router.post("/register", response_model=TokenResponse, status_code=status.HTTP_201_CREATED)
async def register(request: Request, body: RegisterRequest, db: AsyncSession = Depends(get_db)):
    existing = await db.scalar(select(User).where(User.email == body.email.lower()))
    if existing:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Email already registered")

    user = User(
        email=body.email.lower(),
        display_name=body.display_name,
        password_hash=hash_password(body.password),
        role=UserRole.TRADER,
        is_active=True,
    )
    db.add(user)
    await db.flush()
    return await issue_tokens(db, request, user)


@router.post("/login", response_model=TokenResponse)
async def login(request: Request, body: LoginRequest, db: AsyncSession = Depends(get_db)):
    user = await db.scalar(select(User).where(User.email == body.email.lower()))
    if not user or not user.is_active or not verify_password(body.password, user.password_hash):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid email or password")
    return await issue_tokens(db, request, user)


@router.post("/refresh", response_model=TokenResponse)
async def refresh(request: Request, body: RefreshRequest, db: AsyncSession = Depends(get_db)):
    try:
        payload = decode_token(body.refresh_token)
    except ValueError as exc:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail=str(exc)) from exc

    if payload.get("type") != "refresh" or not payload.get("sub") or not payload.get("sid"):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid refresh token")

    user_id = int(payload["sub"])
    refresh_hash = hashlib.sha256(body.refresh_token.encode("utf-8")).hexdigest()
    session = await db.scalar(
        select(RefreshSession).where(
            RefreshSession.session_id == payload["sid"],
            RefreshSession.user_id == user_id,
            RefreshSession.refresh_token_hash == refresh_hash,
        )
    )

    if not session or session.revoked_at is not None:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Refresh session is inactive")

    expires_at = session.expires_at
    if expires_at.tzinfo is None:
        expires_at = expires_at.replace(tzinfo=timezone.utc)
    if expires_at <= datetime.now(timezone.utc):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Refresh token expired")

    user = await db.scalar(select(User).where(User.id == user_id))
    if not user or not user.is_active:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="User unavailable")

    session.revoked_at = datetime.now(timezone.utc)
    await db.commit()
    return await issue_tokens(db, request, user)


@router.post("/logout")
async def logout(body: RefreshRequest, db: AsyncSession = Depends(get_db)):
    refresh_hash = hashlib.sha256(body.refresh_token.encode("utf-8")).hexdigest()
    session = await db.scalar(select(RefreshSession).where(RefreshSession.refresh_token_hash == refresh_hash))
    if session and session.revoked_at is None:
        session.revoked_at = datetime.now(timezone.utc)
        await db.commit()
    return {"success": True}

from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.database import init_db
from app.routers import accounts, orders, kill_switch, health


@asynccontextmanager
async def lifespan(app: FastAPI):
    await init_db()
    yield


app = FastAPI(
    title="OMNI-SYNC API",
    description="Multi-Account Trade Mirroring Platform API",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(health.router, prefix="/health", tags=["Health"])
app.include_router(accounts.router, prefix="/api/v1/accounts", tags=["Accounts"])
app.include_router(orders.router, prefix="/api/v1/orders", tags=["Orders"])
app.include_router(kill_switch.router, prefix="/api/v1/kill-switch", tags=["Kill Switch"])


@app.get("/")
async def root():
    return {"message": "OMNI-SYNC API", "version": "1.0.0", "docs": "/docs"}
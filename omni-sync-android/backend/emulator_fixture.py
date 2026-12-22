"""Local-only, disposable API for emulator instrumentation. Never connects to the app database."""
import asyncio
import os
os.environ["DATABASE_URL"] = "sqlite+aiosqlite:///:memory:"

import uvicorn
from app.database import AsyncSessionLocal, init_db
from app.main import app
from app.models.account import Account, AccountType, Order, OrderSide, OrderStatus, OrderType, MirrorMode


async def main():
    await init_db()
    async with AsyncSessionLocal() as db:
        account = Account(account_id="TEST", name="Fixture", type=AccountType.MASTER,
                          broker="Fixture", broker_account_id="TEST", api_key="unused", api_secret="unused")
        db.add(account)
        await db.flush()
        states = [OrderStatus.PENDING, OrderStatus.FILLED, OrderStatus.REJECTED, OrderStatus.CANCELLED]
        for n in range(1, 402):
            db.add(Order(master_order_id=f"SIM-{n}", master_account_id=account.id,
                         symbol="EURUSD" if n % 2 == 0 else "GBPUSD",
                         side=OrderSide.BUY, type=OrderType.MARKET,
                         master_quantity=5, child_quantity=n / 100, master_price=1.2,
                         status=states[(n - 1) % 4],
                         mirror_mode=MirrorMode.SIMULATION if n <= 400 else MirrorMode.LIVE))
        await db.commit()
    await uvicorn.Server(uvicorn.Config(app, host="127.0.0.1", port=8011)).serve()


if __name__ == "__main__":
    asyncio.run(main())

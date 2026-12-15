import pytest
import pytest_asyncio
import os
from httpx import AsyncClient
from app.main import app
from app.database import get_db

os.environ["DATABASE_URL"] = "sqlite+aiosqlite:///./test.db"

from sqlalchemy.ext.asyncio import create_async_engine
from sqlalchemy.ext.asyncio import AsyncSession
from app.database import Base

test_engine = create_async_engine(
    "sqlite+aiosqlite:///./test.db",
    echo=False,
    connect_args={"check_same_thread": False},
)

from app.database import Base

@pytest.fixture(scope="function", autouse=True)
async def setup_db():
    """Create tables before each test"""
    async with test_engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    yield
    async with test_engine.begin() as conn:
        await conn.run_sync(Base.metadata.drop_all)

@pytest.fixture
def async_client():
    from httpx import ASGITransport, AsyncClient
    from app.main import app
    from app.database import get_db

    async def override_get_db():
        async with AsyncSession(test_engine, expire_on_commit=False) as session:
            try:
                yield session
            finally:
                await session.close()
    
    app.dependency_overrides[get_db] = override_get_db
    
    transport = ASGITransport(app=app)
    client = AsyncClient(transport=transport, base_url="http://test")
    yield client
    app.dependency_overrides.clear()

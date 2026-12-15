import pytest
from httpx import AsyncClient

@pytest.mark.asyncio
async def test_register(async_client):
    response = await async_client.post("/api/v1/auth/register", json={
        "email": "test@example.com",
        "display_name": "Test User",
        "password": "TestPassword123!"
    })
    assert response.status_code == 201
    data = response.json()
    assert "access_token" in data
    assert data["token_type"] == "bearer"

@pytest.mark.asyncio
async def test_login(async_client):
    # First register
    await async_client.post("/api/v1/auth/register", json={
        "email": "test@example.com",
        "display_name": "Test User",
        "password": "TestPassword123!"
    })
    
    response = await async_client.post("/api/v1/auth/login", json={
        "email": "test@example.com",
        "password": "TestPassword123!"
    })
    assert response.status_code == 200
    data = response.json()
    assert "access_token" in data
    assert data["token_type"] == "bearer"

@pytest.mark.asyncio
async def test_refresh_token(async_client):
    # Register and login
    await async_client.post("/api/v1/auth/register", json={
        "email": "test@example.com",
        "display_name": "Test User",
        "password": "TestPassword123!"
    })
    response = await async_client.post("/api/v1/auth/login", json={
        "email": "test@example.com",
        "password": "TestPassword123!"
    })
    tokens = response.json()
    
    response = await async_client.post("/api/v1/auth/refresh", json={
        "refresh_token": tokens["refresh_token"]
    })
    assert response.status_code == 200
    data = response.json()
    assert "access_token" in data
    assert data["token_type"] == "bearer"

@pytest.mark.asyncio
async def test_logout(async_client):
    await async_client.post("/api/v1/auth/register", json={
        "email": "test@example.com",
        "display_name": "Test User",
        "password": "TestPassword123!"
    })
    login = await async_client.post("/api/v1/auth/login", json={
        "email": "test@example.com",
        "password": "TestPassword123!"
    })
    refresh = login.json()["refresh_token"]
    
    response = await async_client.post("/api/v1/auth/logout", json={
        "refresh_token": refresh
    })
    assert response.status_code == 200
    assert response.json()["success"] is True

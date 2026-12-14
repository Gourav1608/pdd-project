# OMNI-SYNC Android

A multi-account trade mirroring platform with **Kotlin/Jetpack Compose** Android frontend and **Python FastAPI** backend with **PostgreSQL**.

## Architecture

```
┌─────────────────────┐     ┌─────────────────────┐
│   Android App       │     │   Web App (Existing) │
│   (Kotlin/Compose)  │     │   (Next.js/React)    │
└──────────┬──────────┘     └──────────┬──────────┘
           │                           │
           ▼                           ▼
    ┌─────────────────────────────────────────┐
    │           Python FastAPI Backend         │
    │         (Shared API Layer)               │
    └────────────────────┬────────────────────┘
                         │
                         ▼
                ┌─────────────────┐
                │   PostgreSQL    │
                │   (Database)    │
                └─────────────────┘
```

Both clients share the **same REST API** and **PostgreSQL database**.

## Quick Start

### Prerequisites
- Docker & Docker Compose
- Android Studio (Koala or later)
- JDK 17+
- Python 3.12+

### Backend Setup
```bash
cd backend
cp .env.example .env
# Edit .env with your settings

docker compose up -d postgres
# Wait for postgres to be healthy
docker compose up -d backend
```

API available at: http://localhost:8000/docs

### Android App
```bash
cd android
# Open in Android Studio
# Build → Make Project (Ctrl+F9)
# Run on emulator/device
```

### Run Tests
```bash
# Backend
cd backend && pytest

# Android
cd android && ./gradlew test connectedCheck
```

## Project Structure

```
omni-sync-android/
├── backend/                 # FastAPI + PostgreSQL
│   ├── app/
│   │   ├── models/         # SQLAlchemy models
│   │   ├── schemas/        # Pydantic schemas
│   │   ├── routers/        # API endpoints
│   │   ├── database.py     # SQLAlchemy setup
│   │   └── main.py         # FastAPI app
│   ├── alembic/            # DB migrations
│   ├── requirements.txt
│   └── Dockerfile
├── android/                 # Kotlin + Jetpack Compose
│   └── app/
│       ├── src/main/
│       │   ├── java/com/omnisync/
│       │   │   ├── data/   # API, Repository, Room
│       │   │   ├── ui/     # Compose screens
│       │   │   └── di/     # Hilt modules
│       │   └── res/        # Resources
│       └── build.gradle.kts
├── docker-compose.yml
└── README.md
```

## API Endpoints

| Endpoint | Description |
|----------|-------------|
| `GET /api/v1/accounts` | List accounts (paginated) |
| `POST /api/v1/accounts` | Create account |
| `GET /api/v1/accounts/{id}` | Get account |
| `PATCH /api/v1/accounts/{id}` | Update account |
| `POST /api/v1/orders/simulate` | Simulate order mirroring |
| `POST /api/v1/orders/mirror` | Execute mirror order |
| `GET /api/v1/orders` | List orders |
| `GET /api/v1/kill-switch/status` | Kill switch status |
| `POST /api/v1/kill-switch/trigger` | Activate kill switch |
| `POST /api/v1/kill-switch/reset` | Reset kill switch |

## Key Features

- **Capital-proportional order mirroring** with lot-step rounding
- **Risk controls**: slippage limits, margin buffers, drawdown limits
- **Kill switch**: instant halt + order cancellation
- **Real-time execution feed** with WebSocket support
- **Offline-first** Android app with Room caching
- **PWA support** for web app

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `DATABASE_URL` | PostgreSQL connection string | `postgresql+asyncpg://omni:omni@localhost:5432/omni_sync` |
| `SECRET_KEY` | JWT signing key | **Required** |
| `ALGORITHM` | JWT algorithm | `HS256` |
| `ACCESS_TOKEN_EXPIRE_MINUTES` | Token expiry | `30` |

## License

MIT
# Sentinel — Application Performance Monitoring Platform

Sentinel is a full-stack application performance monitoring (APM) and observability platform designed to collect, process, and visualize application telemetry.

It provides centralized log management, metric monitoring, distributed trace collection, alerting, and incident management through a unified dashboard.

## Features

### Authentication & Project Management
- User registration and login.
- JWT-based authentication.
- Argon2 password hashing.
- Project creation and management.
- Project-scoped API keys.
- API key generation, validation, and revocation.

### Telemetry Ingestion
- Log ingestion and retrieval.
- Metric ingestion and retrieval.
- Distributed trace and span ingestion.
- Secure ingestion using project API keys.
- Python SDK for sending telemetry.

### Monitoring & Analytics
- Centralized monitoring dashboard.
- Total logs, metrics, and traces.
- Error statistics.
- Recent application activity.
- 24-hour metric timeseries.
- Hourly metric aggregation.

### Alerting
- Custom metric-based alert rules.
- Configurable comparison operators and thresholds.
- Severity levels.
- Automatic alert triggering during metric ingestion.
- Alert resolution.

### Incident Management
- Incident creation and management.
- Incident status tracking.
- Investigation workflow.

## Technology Stack

| Component | Technology |
|---|---|
| Frontend | Next.js, React, TypeScript |
| Styling | Tailwind CSS, CSS Modules |
| Backend | Python, FastAPI |
| Authentication | JWT, Argon2 |
| ORM | SQLAlchemy |
| Database | PostgreSQL |
| Telemetry Storage | ClickHouse |
| Caching / Messaging Infrastructure | Redis |
| Database Migrations | Alembic |
| SDK | Python, HTTPX |
| Containerization | Docker, Docker Compose |

flowchart TD
    U[User] --> FE[Next.js Frontend]
    FE --> API[FastAPI Backend]

    SDK[Python SDK] -->|API Key| API

    API -->|Users, Projects, API Keys| PG[(PostgreSQL)]
    API -->|Logs, Metrics, Traces| CH[(ClickHouse)]

    API --> AR[Alert Evaluation]
    AR --> AL[(Alerts)]

    API --> IM[Incident Management]
    IM --> PG

    subgraph Docker Compose
        API
        PG
        CH
        R[(Redis)]
    end

## Project Structure


Sentinel/
│
├── backend/
│   ├── app/
│   │   ├── api/
│   │   ├── core/
│   │   ├── database/
│   │   ├── models/
│   │   ├── schemas/
│   │   └── main.py
│   │
│   ├── migrations/
│   ├── alembic/
│   ├── alembic.ini
│   ├── Dockerfile
│   └── .env
│
├── frontend/
│   ├── app/
│   ├── features/
│   ├── components/
│   └── lib/
│
├── python-sdk/
│   ├── sentinel_sdk/
│   ├── pyproject.toml
│   ├── README.md
│   └── test_sdk.py
│
└── docker-compose.yml
```

## Getting Started

### Prerequisites

Install:

- Docker Desktop
- Node.js and npm
- Git
- Python 3.10 or newer for the Python SDK

### 1. Clone the Repository

```bash
git clone <repository-url>
cd Sentinel
```

### 2. Configure Environment Variables

Create `backend/.env`:

```env
DATABASE_URL=postgresql+psycopg://sentinel:YOUR_PASSWORD@localhost:5434/sentinel
```

Use your own secure credentials for non-development deployments.

Docker Compose supplies the backend container with its internal PostgreSQL connection string, overriding the local connection value above.

### 3. Start Backend Infrastructure

From the project root:

```bash
docker compose up --build -d
```

This starts:

- FastAPI backend
- PostgreSQL
- ClickHouse
- Redis

### 4. Run Database Migrations

```bash
docker compose exec backend alembic upgrade head
```

### 5. Access the Backend

FastAPI:

`http://localhost:8001`

Interactive API documentation:

`http://localhost:8001/docs`

### 6. Start the Frontend

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Open:

`http://localhost:3000`

### 7. Set Up the Python SDK

Open another terminal:

```bash
cd python-sdk
python -m venv .venv
```

Activate the environment on Windows:

```powershell
.venv\Scripts\Activate.ps1
```

Install the SDK:

```bash
python -m pip install -e .
```

Configure your project API key:

```powershell
$env:SENTINEL_API_KEY="YOUR_API_KEY"
```

Run the SDK integration test:

```bash
python test_sdk.py
```

## API Authentication

Sentinel uses two authentication mechanisms:

**JWT Authentication**

Used for authenticated dashboard operations, project management, and telemetry retrieval.

**Project API Keys**

Used by applications and SDK clients to submit telemetry.

API keys are hashed before being stored in PostgreSQL. Revoked keys are rejected during ingestion authentication.

## Data Storage

**PostgreSQL**

Stores application users, projects, API keys, alert rules, alerts, and incidents.

**ClickHouse**

Stores high-volume telemetry data, including logs, metrics, and distributed traces.

**Redis**

Provides the infrastructure for caching and messaging-related functionality.

## Development

Start the Docker services:

```bash
docker compose up -d
```

View backend logs:

```bash
docker compose logs -f backend
```

Stop services:

```bash
docker compose down
```

Apply new database migrations:

```bash
docker compose exec backend alembic upgrade head
```

## Security Considerations

- Passwords are hashed using Argon2.
- Dashboard endpoints use JWT authentication.
- Project ownership is verified for protected operations.
- API keys are stored as SHA-256 hashes.
- Revoked API keys cannot authenticate telemetry ingestion.
- Development credentials should be replaced before deployment.

## Project Goals

Sentinel was developed to explore the engineering principles behind modern observability platforms, including:

- REST API design.
- Authentication and authorization.
- Database modeling and migrations.
- High-volume telemetry ingestion.
- Time-series aggregation.
- Distributed tracing.
- Metric-based alert evaluation.
- Full-stack application architecture.
- Containerized development environments.

---
**Sentinel — Unified Application Observability.**
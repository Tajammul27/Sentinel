# Sentinel

**A Full-Stack Application Performance Monitoring and Observability Platform**

Sentinel is an observability platform designed to help developers monitor application health, investigate performance issues, track distributed requests, and manage incidents through a centralized dashboard.

It brings together logs, metrics, distributed tracing, real-time monitoring, alerting, and incident management in one platform.

## Screenshots

### Dashboard
![Sentinel Dashboard](docs/screenshots/dashboard.png)

### Logs
![Logs Monitoring](docs/screenshots/logs.png)

### Metrics
![Metrics Monitoring](docs/screenshots/metrics.png)

### Distributed Tracing
![Distributed Tracing](docs/screenshots/traces.png)

### Incident Management
![Incident Management](docs/screenshots/incidents.png)

## Features

### Log Monitoring
- Centralized application log ingestion.
- Log inspection and error investigation.
- Structured visibility into application events.

### Metrics Monitoring
- Application metrics ingestion and visualization.
- Interactive performance dashboards.
- Monitoring of application behaviour over time.

### Distributed Tracing
- Trace and span ingestion.
- Distributed request inspection.
- Visibility into request execution across application components.

### Real-Time Monitoring
- Live observability dashboard updates.
- Centralized monitoring of incoming telemetry.

### Alert Management
- Alert configuration and management.
- Visibility into conditions requiring attention.

### Incident Management
- Incident tracking and lifecycle management.
- Incident status updates.
- Incident resolution workflow.

### Python SDK
- Dedicated Python SDK for application telemetry ingestion.
- API-key-based authentication.
- Simplified interfaces for sending logs, metrics, and traces.

## Architecture

Sentinel uses a frontend-backend architecture with separate storage and infrastructure components.

```text
 Applications
      |
      v
 Sentinel Python SDK
      |
      v
 FastAPI Backend
      |
      +-------------------+
      |         |         |
      v         v         v
 PostgreSQL  ClickHouse  Redis
      |         |         |
      +---------+---------+
                |
                v
         Next.js Frontend
                |
                v
       Observability Dashboard
```

## Technology Stack

| Component | Technology |
|---|---|
| Frontend | Next.js, React, TypeScript |
| Styling | Tailwind CSS |
| Data Visualization | Recharts |
| Backend | Python, FastAPI |
| Relational Database | PostgreSQL |
| Analytics Database | ClickHouse |
| Cache / Infrastructure | Redis |
| Containerization | Docker |
| SDK | Python, HTTPX |

## Project Structure

```text
Sentinel/
├── backend/
├── frontend/
├── sdk/
├── docker-compose.yml
└── README.md
```

## Getting Started

### Prerequisites

- Git
- Docker Desktop
- Node.js and npm
- Python

### 1. Clone the Repository

```bash
git clone https://github.com/Tajammul27/Sentinel.git
cd Sentinel
```

### 2. Configure Environment Variables

Configure the required environment variables for the backend and frontend before starting the application.

Keep credentials and API keys out of version control.

### 3. Start Backend Services

```bash
docker compose up -d
```

This starts the services configured in Docker Compose.

### 4. Start the Frontend

Open a separate terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the application at:

```text
http://localhost:3000
```

## Engineering Highlights

- Designed a centralized observability platform for application monitoring.
- Separated relational application data from analytical telemetry storage.
- Integrated PostgreSQL, ClickHouse, and Redis.
- Implemented distributed tracing and telemetry ingestion.
- Built real-time monitoring capabilities.
- Implemented alert and incident management workflows.
- Developed and integration-tested a Python SDK for authenticated telemetry ingestion.
- Containerized backend infrastructure using Docker.

## Future Improvements

- Expand observability integrations.
- Extend alerting and notification capabilities.
- Improve trace analysis and performance diagnostics.
- Expand SDK capabilities and documentation.

## Author

**Tajammul**

GitHub: [@Tajammul27](https://github.com/Tajammul27)

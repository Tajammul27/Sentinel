from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.routes.auth import router as auth_router
from app.api.routes.projects import router as projects_router
from app.database.clickhouse import initialize_clickhouse
from app.api.routes.telemetry import router as telemetry_router
from app.api.routes.alert_rules import router as alert_rules_router
from app.api.routes.incidents import router as incidents_router

@asynccontextmanager
async def lifespan(app: FastAPI):
    initialize_clickhouse()
    yield


app = FastAPI(lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_router)
app.include_router(projects_router)
app.include_router(telemetry_router)
app.include_router(alert_rules_router)
app.include_router(incidents_router)


@app.get("/")
def home():
    return {"message": "HI! Sentinel"}


@app.get("/health")
def health():
    return {"status": "healthy"}
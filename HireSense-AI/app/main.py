"""FastAPI application entrypoint for TalentVerity AI (formerly HireSense-AI)."""

from contextlib import asynccontextmanager
from pathlib import Path

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from app.api.routes import router as legacy_router
from app.api.v2_routes import v2_router
from app.config import settings
from app.database.session import init_db


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Initialize database on startup
    init_db()
    yield
    # Shutdown logic if needed


def create_app() -> FastAPI:
    # Ensure tables are initialized
    init_db()

    api = FastAPI(
        title="TalentVerity AI API",
        description="Agentic Hybrid RAG Talent & Career Intelligence Platform API.",
        version="2.0.0",
        lifespan=lifespan,
    )

    api.add_middleware(
        CORSMiddleware,
        allow_origins=settings.cors_origins,
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    # Legacy endpoints: /health, /skills/catalog, /analyze
    api.include_router(legacy_router)

    # Upgraded v2 endpoints: /api/v2/*
    api.include_router(v2_router)

    # Mount production React build if dist exists
    web_dist = Path(__file__).resolve().parents[1] / "frontend" / "web" / "dist"
    if web_dist.exists():
        api.mount("/", StaticFiles(directory=str(web_dist), html=True), name="web_app")

    return api


app = create_app()

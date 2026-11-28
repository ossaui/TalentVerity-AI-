"""FastAPI application entrypoint for TalentVerity AI (formerly HireSense-AI)."""

from contextlib import asynccontextmanager
from pathlib import Path

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import HTMLResponse
from fastapi.staticfiles import StaticFiles

from app.api.auth_routes import auth_router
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

    # Authentication endpoints: /api/v2/auth/*
    api.include_router(auth_router)

    # Upgraded v2 endpoints: /api/v2/*
    api.include_router(v2_router)

    # Mount production React build if dist exists, or provide informative index page
    web_dist = Path(__file__).resolve().parents[1] / "frontend" / "web" / "dist"
    if web_dist.exists():
        api.mount("/", StaticFiles(directory=str(web_dist), html=True), name="web_app")
    else:
        @api.get("/", response_class=HTMLResponse)
        def index_fallback():
            return HTMLResponse(
                """<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>TalentVerity AI — Platform API</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background: #F8F7F2; color: #142B4A; padding: 48px 20px; }
    .card { background: white; border: 1px solid #E2E7ED; border-radius: 8px; padding: 36px; max-width: 680px; margin: 0 auto; box-shadow: 0 4px 12px rgba(20,43,74,0.06); }
    h1 { color: #142B4A; margin-top: 0; font-size: 26px; }
    .badge { display: inline-block; background: #E8F5E9; color: #287A58; padding: 4px 10px; border-radius: 4px; font-weight: 600; font-size: 13px; }
    a { color: #142B4A; font-weight: 600; text-decoration: underline; }
    pre { background: #F4F6F9; border: 1px solid #E2E7ED; padding: 12px 16px; border-radius: 6px; font-size: 14px; overflow-x: auto; }
    hr { border: none; border-top: 1px solid #E2E7ED; margin: 24px 0; }
  </style>
</head>
<body>
  <div class="card">
    <span class="badge">API & Engine Live</span>
    <h1>TalentVerity AI</h1>
    <p><strong>Intelligence, verified.</strong> The backend API and shared hybrid RAG intelligence engine are operational.</p>
    <p>📚 <strong>Interactive API Documentation:</strong> <a href="/docs">/docs (Swagger UI)</a></p>
    <hr>
    <h3>To Launch the Modern React 18 Platform:</h3>
    <pre>cd frontend/web
npm install
npm run build</pre>
    <p>Refresh this page once built to load the enterprise interface, or run the hot-reload dev server:</p>
    <pre>cd frontend/web
npm run dev</pre>
  </div>
</body>
</html>"""
            )

    return api


app = create_app()

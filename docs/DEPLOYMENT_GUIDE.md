# TalentVerity AI — Production Deployment Guide

---

## 1. Architecture & Infrastructure Overview

TalentVerity AI is a multi-tenant, agentic retrieval-augmented generation (RAG) platform consisting of:

1. **Backend Engine**: FastAPI ASGI application serving RESTful APIs (`/api/v2/*`, `/api/v2/auth/*`, and `/analyze`) running Python 3.11+.
2. **Database Layer**: SQLAlchemy 2.0 ORM with native support for both **PostgreSQL 15+** (production) and **SQLite** (local development/testing).
3. **Frontend Application**: React 18 single-page application built with Vite, TypeScript, and Tailwind CSS, styled using the enterprise warm off-white (`#F8F7F2`) and dark navy (`#142B4A`) palette.
4. **Retrieval & Agent Engine**: Ingestion pipeline, section-aware chunker, BM25 lexical ranker, dense vector retriever, Reciprocal Rank Fusion (RRF), and grounded agent orchestrator.

```
                    ┌───────────────────────────────┐
                    │    React 18 SPA (Vite Web)    │
                    │      Port: 5180 or CDN        │
                    └──────────────┬────────────────┘
                                   │ HTTP/JSON + Bearer JWT
                    ┌──────────────▼────────────────┐
                    │     FastAPI Backend (Uvicorn) │
                    │           Port: 8000          │
                    └───────┬──────────────┬────────┘
                            │              │
             ┌──────────────▼─────┐  ┌─────▼─────────────────────────┐
             │ SQLAlchemy Database │  │ TalentVerity Core RAG Engine  │
             │ PostgreSQL / SQLite │  │  - Section-Aware Chunking    │
             │ - Multi-Tenant Data │  │  - Hybrid BM25 + Dense RRF   │
             │ - Auth & Workspaces │  │  - Substring Grounding Gate  │
             └────────────────────┘  └───────────────────────────────┘
```

---

## 2. Environment Configuration

Copy `.env.example` to `.env` in the `HireSense-AI/` directory:

```bash
cp HireSense-AI/.env.example HireSense-AI/.env
```

### Production Environment Variables

| Variable | Description | Production Default / Example |
| :--- | :--- | :--- |
| `ENVIRONMENT` | Application environment (`development`, `staging`, `production`) | `production` |
| `DATABASE_URL` | SQLAlchemy connection string | `postgresql+psycopg2://user:pass@db:5432/talentverity` |
| `JWT_SECRET_KEY` | High-entropy secret for signing session JWTs (minimum 32 bytes) | `e.g. openssl rand -hex 32` |
| `JWT_ALGORITHM` | Algorithm used for JWT signatures | `HS256` |
| `JWT_ACCESS_TOKEN_EXPIRE_MINUTES` | Session validity duration | `1440` (24 hours) |
| `BACKEND_CORS_ORIGINS` | Comma-separated list of allowed frontend origins for CORS | `https://app.talentverity.ai,https://talentverity.ai` |
| `UPLOAD_DIR` | Filesystem path for staging uploaded documents | `/var/lib/talentverity/uploads` |
| `MAX_UPLOAD_SIZE_BYTES` | Maximum single-file upload size (bytes) | `15728640` (15 MB) |

---

## 3. Containerized Deployment (Docker & Docker Compose)

The repository provides a multi-container Docker configuration with PostgreSQL and automated healthchecks.

### 3.1 Quick Start with Docker Compose

```bash
cd HireSense-AI
docker-compose up -d --build
```

### 3.2 Inspecting Service Health

Verify running containers:
```bash
docker-compose ps
```

Check API logs:
```bash
docker-compose logs -f api
```

Check healthcheck endpoint:
```bash
curl http://localhost:8000/api/v2/health
```

Expected JSON response:
```json
{
  "status": "healthy",
  "version": "2.0.0",
  "system": "TalentVerity AI Enterprise",
  "database": "connected"
}
```

---

## 4. Bare Metal / Virtual Machine Deployment

For Linux servers (Ubuntu 22.04 LTS / Debian 12):

### 4.1 System Dependencies

```bash
sudo apt-get update
sudo apt-get install -y python3-pip python3-venv libpq-dev postgresql postgresql-contrib nginx
```

### 4.2 Backend Service Setup

1. Create a dedicated application user:
   ```bash
   sudo useradd -m -s /bin/bash talentverity
   sudo su - talentverity
   git clone -b feature/hiresense-v2-agentic-rag https://github.com/ossaui/HireSense-AI.git app
   cd app/HireSense-AI
   ```

2. Setup virtual environment:
   ```bash
   python3 -m venv .venv
   source .venv/bin/activate
   pip install --upgrade pip
   pip install -r requirements.txt
   ```

3. Setup systemd unit (`/etc/systemd/system/talentverity-api.service`):
   ```ini
   [Unit]
   Description=TalentVerity AI API Service
   After=network.target postgresql.service

   [Service]
   User=talentverity
   WorkingDirectory=/home/talentverity/app/HireSense-AI
   Environment="PATH=/home/talentverity/app/HireSense-AI/.venv/bin"
   EnvironmentFile=/home/talentverity/app/HireSense-AI/.env
   ExecStart=/home/talentverity/app/HireSense-AI/.venv/bin/uvicorn app.main:app --host 127.0.0.1 --port 8000 --workers 4 --proxy-headers
   Restart=always
   RestartSec=5

   [Install]
   WantedBy=multi-user.target
   ```

4. Enable and start the service:
   ```bash
   sudo systemctl daemon-reload
   sudo systemctl enable --now talentverity-api
   ```

### 4.3 Frontend Web Setup

1. Build static production assets:
   ```bash
   cd /home/talentverity/app/HireSense-AI/frontend/web
   npm install
   npm run build
   ```
   This generates compiled, gzip-optimized production bundles in `dist/`.

2. Configure Nginx (`/etc/nginx/sites-available/talentverity.conf`):
   ```nginx
   server {
       listen 80;
       server_name app.talentverity.ai;

       # Frontend Single Page App
       location / {
           root /home/talentverity/app/HireSense-AI/frontend/web/dist;
           try_files $uri $uri/ /index.html;
           expires 1d;
           add_header Cache-Control "public, max-age=86400";
       }

       # Backend API Proxy
       location /api/ {
           proxy_pass http://127.0.0.1:8000/api/;
           proxy_set_header Host $host;
           proxy_set_header X-Real-IP $remote_addr;
           proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
           proxy_set_header X-Forwarded-Proto $scheme;
       }

       # File Upload limits
       client_max_body_size 15M;
   }
   ```

3. Enable site and configure SSL with Certbot:
   ```bash
   sudo ln -s /etc/nginx/sites-available/talentverity.conf /etc/nginx/sites-enabled/
   sudo nginx -t
   sudo systemctl reload nginx
   sudo certbot --nginx -d app.talentverity.ai
   ```

---

## 5. Cloud Platform Deployments

### 5.1 Render (backend, Docker)

The repository ships a Blueprint (`render.yaml` at the repo root) that provisions the FastAPI web service and a managed PostgreSQL instance together.

#### One-click Blueprint deploy

1. Push this repository to GitHub (Render builds from the remote, not your local folder).
2. In the Render Dashboard choose **New → Blueprint**, select the repository, and apply.
3. Render creates:
   - **Web Service** `talentverity-api` — Docker runtime, `rootDir: HireSense-AI`, health check `/api/v2/health`, plan `free` (512 MB).
   - **PostgreSQL** `talentverity-db` — `DATABASE_URL` is injected into the web service automatically.
   - `JWT_SECRET_KEY` — generated and stored by Render (never committed).
4. After the first deploy succeeds, open the service's **Environment** tab and set `BACKEND_CORS_ORIGINS` to your frontend origin, e.g. `https://talentverity.netlify.app`. Render redeploys on save.

#### Manual deploy (no Blueprint)

| Setting | Value |
| :--- | :--- |
| Environment / Language | **Docker** |
| Root Directory | `HireSense-AI` |
| Dockerfile Path | `./Dockerfile` (relative to the root directory) |
| Health Check Path | `/api/v2/health` |
| Instance type | `Free` to trial, `Starter` (2 GB) for real traffic |

Then set these environment variables:

| Variable | Value |
| :--- | :--- |
| `ENVIRONMENT` | `production` |
| `DATABASE_URL` | Render PostgreSQL **Internal Database URL** |
| `JWT_SECRET_KEY` | `python -c "import secrets; print(secrets.token_hex(32))"` |
| `BACKEND_CORS_ORIGINS` | Your frontend origin(s), comma-separated |
| `USE_SENTENCE_TRANSFORMERS` | `false` |
| `LLM_PROVIDER` | `template` |

Notes specific to Render:

- **Port binding**: the container binds `0.0.0.0` on `$PORT` (Render's default is `10000`); the `Dockerfile` `CMD` handles this, so do not override it with `--port 8000`.
- **Database**: do not leave `DATABASE_URL` on SQLite. Render's filesystem is ephemeral, so accounts, uploads, and analyses are wiped on every deploy/restart. Attach the PostgreSQL instance and use its internal URL. `postgres://` and `postgresql://` URLs are normalized to the `psycopg2` driver automatically.
- **Tables** are created on startup (`Base.metadata.create_all`); no separate migration step is required.
- **Memory**: free instances have 512 MB. Large PDF batches plus scikit-learn/PDF libraries can approach that limit; use the Starter plan for production workloads.
- **Cold starts**: free web services spin down after ~15 minutes of inactivity, and free PostgreSQL instances expire after 30 days unless upgraded.

#### Verify the deployment

```bash
curl -s https://<your-service>.onrender.com/api/v2/health
curl -s -X POST https://<your-service>.onrender.com/api/v2/auth/signup \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@example.com","password":"SecurePassword123!","full_name":"Admin User"}'
```

Swagger UI is served at `https://<your-service>.onrender.com/docs`.

### 5.2 Vercel / Netlify (Frontend)
- Set root directory to `HireSense-AI/frontend/web`.
- Build command: `npm run build`
- Output directory: `dist`
- Set `VITE_API_URL` to point to the production backend URL (e.g. `https://api.talentverity.ai`).

---

## 6. Verification and Smoke Testing

Run the automated verification suite against your deployed instance:

```bash
# 1. Health check
curl -s -X GET "https://app.talentverity.ai/api/v2/health" | grep "healthy"

# 2. Account signup
curl -s -X POST "https://app.talentverity.ai/api/v2/auth/signup" \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@example.com","password":"SecurePassword123!","full_name":"Admin User"}'
```

from collections.abc import Generator

from sqlalchemy import create_engine
from sqlalchemy.orm import Session, sessionmaker

from app.config import settings
from app.database.base import Base
from app.models.database_models import Candidate, CandidateSkill, Job, Match, Resume

connect_args = {"check_same_thread": False} if settings.database_url.startswith("sqlite") else {}
engine = create_engine(settings.database_url, connect_args=connect_args, future=True)
SessionLocal = sessionmaker(bind=engine, autoflush=False, autocommit=False, future=True)


def init_db() -> None:
    Base.metadata.create_all(bind=engine)
    _migrate_sqlite()
    if _ensure_default_workspace():
        _sync_user_id_sequence()


def _sync_user_id_sequence() -> None:
    """Advance the users.id sequence past the seeded guest row (PostgreSQL only).

    The guest user is inserted with an explicit id, which does not advance the
    SERIAL/IDENTITY sequence. Without this, the first real signup would try to
    reuse id=1 and fail with a duplicate primary key error on PostgreSQL.
    """
    from sqlalchemy import text

    if engine.dialect.name != "postgresql":
        return

    with engine.begin() as conn:
        conn.execute(
            text(
                "SELECT setval(pg_get_serial_sequence('users', 'id'), "
                "COALESCE((SELECT MAX(id) FROM users), 1))"
            )
        )


def _ensure_default_workspace() -> bool:
    """Ensure User(id=1) and Workspace(id='default') exist for unauthenticated guest workflows.

    Returns True when the guest user row was just created.
    """
    from sqlalchemy import select
    from app.models.database_models import User, Workspace, utc_now

    created_user = False
    try:
        with SessionLocal() as db:
            user1 = db.scalar(select(User).where(User.id == 1))
            if not user1:
                user1 = User(
                    id=1,
                    email="guest@talentverity.ai",
                    hashed_password="guest_session_disabled_password",
                    full_name="Guest User",
                    is_active=True,
                    created_at=utc_now(),
                )
                db.add(user1)
                db.flush()
                created_user = True

            ws_default = db.scalar(select(Workspace).where(Workspace.id == "default"))
            if not ws_default:
                ws_default = Workspace(
                    id="default",
                    name="Default Workspace",
                    owner_id=user1.id,
                    is_default=True,
                    created_at=utc_now(),
                )
                db.add(ws_default)
            db.commit()
    except Exception:
        pass

    return created_user


def _migrate_sqlite() -> None:
    """Safe, non-destructive column migrations for SQLite databases."""
    from sqlalchemy import text

    if not settings.database_url.startswith("sqlite"):
        return

    with engine.begin() as conn:
        try:
            # Check workspaces columns
            res_ws = conn.execute(text("PRAGMA table_info(workspaces)")).fetchall()
            ws_cols = [r[1] for r in res_ws]
            if ws_cols and "career_preferences_json" not in ws_cols:
                conn.execute(text("ALTER TABLE workspaces ADD COLUMN career_preferences_json TEXT"))
            if ws_cols and "onboarding_dismissed" not in ws_cols:
                conn.execute(text("ALTER TABLE workspaces ADD COLUMN onboarding_dismissed BOOLEAN DEFAULT 0"))

            # Check document_records columns
            res_docs = conn.execute(text("PRAGMA table_info(document_records)")).fetchall()
            doc_cols = [r[1] for r in res_docs]
            if doc_cols and "parent_document_id" not in doc_cols:
                conn.execute(text("ALTER TABLE document_records ADD COLUMN parent_document_id VARCHAR(64)"))
            if doc_cols and "version" not in doc_cols:
                conn.execute(text("ALTER TABLE document_records ADD COLUMN version INTEGER DEFAULT 1"))
            if doc_cols and "change_notes" not in doc_cols:
                conn.execute(text("ALTER TABLE document_records ADD COLUMN change_notes VARCHAR(255)"))
            if doc_cols and "is_primary" not in doc_cols:
                conn.execute(text("ALTER TABLE document_records ADD COLUMN is_primary BOOLEAN DEFAULT 0"))

            # Check analysis_records columns
            res_anl = conn.execute(text("PRAGMA table_info(analysis_records)")).fetchall()
            anl_cols = [r[1] for r in res_anl]
            if anl_cols and "name" not in anl_cols:
                conn.execute(text("ALTER TABLE analysis_records ADD COLUMN name VARCHAR(255) DEFAULT 'Untitled Analysis'"))
            if anl_cols and "status" not in anl_cols:
                conn.execute(text("ALTER TABLE analysis_records ADD COLUMN status VARCHAR(50) DEFAULT 'completed'"))
            if anl_cols and "updated_at" not in anl_cols:
                conn.execute(text("ALTER TABLE analysis_records ADD COLUMN updated_at DATETIME"))
        except Exception:
            pass


def get_db() -> Generator[Session, None, None]:
    init_db()
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


__all__ = [
    "Base",
    "Candidate",
    "CandidateSkill",
    "Job",
    "Match",
    "Resume",
    "SessionLocal",
    "engine",
    "get_db",
    "init_db",
]

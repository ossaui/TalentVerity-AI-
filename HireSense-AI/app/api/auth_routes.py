"""Authentication API Router for TalentVerity AI."""

from datetime import datetime, timezone
from typing import Any
import uuid

from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, Field

try:
    import email_validator  # noqa: F401
    from pydantic import EmailStr
except ImportError:
    EmailStr = str  # type: ignore[assignment,misc]

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.database.session import get_db
from app.models.database_models import ActivityLog, User, Workspace, utc_now
from app.services.auth import (
    create_access_token,
    get_current_user,
    hash_password,
    verify_password,
)

auth_router = APIRouter(prefix="/api/v2/auth", tags=["auth"])


class SignUpRequest(BaseModel):
    full_name: str = Field(..., min_length=2, max_length=100)
    email: EmailStr
    password: str = Field(..., min_length=8, max_length=128)


class SignInRequest(BaseModel):
    email: EmailStr
    password: str


class PasswordResetRequest(BaseModel):
    email: EmailStr


class AuthResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: dict[str, Any]
    workspace: dict[str, Any]


@auth_router.post("/signup", response_model=AuthResponse)
def signup(req: SignUpRequest, db: Session = Depends(get_db)) -> AuthResponse:
    normalized_email = req.email.strip().lower()

    # Check for existing user
    stmt = select(User).where(User.email == normalized_email)
    existing = db.scalar(stmt)
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="An account with this email address already exists.",
        )

    # Create User
    new_user = User(
        email=normalized_email,
        hashed_password=hash_password(req.password),
        full_name=req.full_name.strip(),
        is_active=True,
        created_at=utc_now(),
    )
    db.add(new_user)
    db.flush()

    # Automatically provision private default workspace for this user
    ws_id = f"ws_{uuid.uuid4().hex[:12]}"
    default_ws = Workspace(
        id=ws_id,
        name=f"{req.full_name.strip().split()[0]}'s Workspace",
        owner_id=new_user.id,
        is_default=True,
        created_at=utc_now(),
    )
    db.add(default_ws)

    # Activity log
    log = ActivityLog(
        user_id=new_user.id,
        workspace_id=ws_id,
        action="ACCOUNT_CREATED",
        details="Registered account and created private default workspace.",
        created_at=utc_now(),
    )
    db.add(log)
    db.commit()
    db.refresh(new_user)
    db.refresh(default_ws)

    token = create_access_token(user_id=new_user.id, email=new_user.email)

    return AuthResponse(
        access_token=token,
        token_type="bearer",
        user={
            "id": new_user.id,
            "email": new_user.email,
            "full_name": new_user.full_name,
            "created_at": new_user.created_at.isoformat(),
        },
        workspace={
            "id": default_ws.id,
            "name": default_ws.name,
            "is_default": default_ws.is_default,
        },
    )


@auth_router.post("/signin", response_model=AuthResponse)
def signin(req: SignInRequest, db: Session = Depends(get_db)) -> AuthResponse:
    normalized_email = req.email.strip().lower()

    stmt = select(User).where(User.email == normalized_email)
    user = db.scalar(stmt)
    if not user or not verify_password(req.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password. Please verify your credentials.",
        )

    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="This account has been deactivated. Please contact support.",
        )

    # Fetch default workspace
    ws_stmt = select(Workspace).where(Workspace.owner_id == user.id).order_by(Workspace.created_at.asc())
    workspace = db.scalar(ws_stmt)
    if not workspace:
        # Provision if missing
        ws_id = f"ws_{uuid.uuid4().hex[:12]}"
        workspace = Workspace(
            id=ws_id,
            name=f"{user.full_name.split()[0]}'s Workspace",
            owner_id=user.id,
            is_default=True,
            created_at=utc_now(),
        )
        db.add(workspace)
        db.commit()
        db.refresh(workspace)

    token = create_access_token(user_id=user.id, email=user.email)

    return AuthResponse(
        access_token=token,
        token_type="bearer",
        user={
            "id": user.id,
            "email": user.email,
            "full_name": user.full_name,
            "created_at": user.created_at.isoformat(),
        },
        workspace={
            "id": workspace.id,
            "name": workspace.name,
            "is_default": workspace.is_default,
        },
    )


@auth_router.get("/me")
def get_me(user: User = Depends(get_current_user), db: Session = Depends(get_db)) -> dict[str, Any]:
    ws_stmt = select(Workspace).where(Workspace.owner_id == user.id)
    workspaces = db.scalars(ws_stmt).all()

    return {
        "id": user.id,
        "email": user.email,
        "full_name": user.full_name,
        "is_active": user.is_active,
        "created_at": user.created_at.isoformat(),
        "workspaces": [
            {
                "id": ws.id,
                "name": ws.name,
                "is_default": ws.is_default,
                "document_count": len(ws.documents),
                "created_at": ws.created_at.isoformat(),
            }
            for ws in workspaces
        ],
    }


@auth_router.post("/signout")
def signout() -> dict[str, str]:
    return {"status": "success", "message": "Successfully signed out."}


@auth_router.post("/forgot-password")
def forgot_password(req: PasswordResetRequest, db: Session = Depends(get_db)) -> dict[str, str]:
    # In production, send secure token via email
    # Always return generic success to prevent email enumeration
    return {
        "status": "success",
        "message": "If an account exists with that email, password reset instructions have been dispatched.",
    }

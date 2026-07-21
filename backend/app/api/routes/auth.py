"""
auth.py — Signup / Login / Me endpoints (JWT-based)
"""
import sqlite3
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
from pydantic import BaseModel, EmailStr, Field

from app.data.storage import get_conn
from app.utils.security import (
    hash_password,
    verify_password,
    create_access_token,
    decode_token,
)

router = APIRouter()
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/api/auth/login")


# ── Schemas ──────────────────────────────────────────────────
class SignupRequest(BaseModel):
    email: EmailStr
    password: str = Field(min_length=6, max_length=128)
    name: Optional[str] = None


class LoginRequest(BaseModel):
    email: EmailStr
    password: str


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: dict


class UserOut(BaseModel):
    email: EmailStr
    name: Optional[str] = None


# ── Helpers ──────────────────────────────────────────────────
def _ensure_users_table():
    with get_conn() as conn:
        conn.execute("""
            CREATE TABLE IF NOT EXISTS users (
                email         TEXT PRIMARY KEY,
                name          TEXT,
                password_hash TEXT NOT NULL,
                created_at    INTEGER NOT NULL DEFAULT (strftime('%s','now'))
            );
        """)
        conn.commit()


def _get_user(email: str) -> Optional[sqlite3.Row]:
    _ensure_users_table()
    with get_conn() as conn:
        return conn.execute(
            "SELECT email, name, password_hash FROM users WHERE email = ?", (email.lower(),)
        ).fetchone()


def get_current_user(token: str = Depends(oauth2_scheme)) -> UserOut:
    email = decode_token(token)
    if not email:
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Invalid or expired token")
    row = _get_user(email)
    if not row:
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "User not found")
    return UserOut(email=row["email"], name=row["name"])


# ── Routes ───────────────────────────────────────────────────
@router.post("/signup", response_model=TokenResponse, status_code=201)
def signup(payload: SignupRequest):
    _ensure_users_table()
    email = payload.email.lower()
    if _get_user(email):
        raise HTTPException(status.HTTP_409_CONFLICT, "Email already registered")

    with get_conn() as conn:
        conn.execute(
            "INSERT INTO users (email, name, password_hash) VALUES (?, ?, ?)",
            (email, payload.name, hash_password(payload.password)),
        )
        conn.commit()

    token = create_access_token(subject=email)
    return TokenResponse(
        access_token=token,
        user={"email": email, "name": payload.name},
    )


@router.post("/login", response_model=TokenResponse)
def login(payload: LoginRequest):
    row = _get_user(payload.email)
    if not row or not verify_password(payload.password, row["password_hash"]):
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Invalid email or password")

    token = create_access_token(subject=row["email"])
    return TokenResponse(
        access_token=token,
        user={"email": row["email"], "name": row["name"]},
    )


@router.get("/me", response_model=UserOut)
def me(user: UserOut = Depends(get_current_user)):
    return user

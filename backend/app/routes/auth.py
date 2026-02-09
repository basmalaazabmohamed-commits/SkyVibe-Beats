"""Auth routes - placeholder for future JWT/OAuth integration."""
from typing import Optional
from fastapi import APIRouter
from pydantic import BaseModel

router = APIRouter()


class SignUpRequest(BaseModel):
    email: str
    password: str
    name: Optional[str] = None


class LoginRequest(BaseModel):
    email: str
    password: str


@router.post("/signup")
def signup(request: SignUpRequest):
    """Placeholder - returns success. Implement with real auth (e.g. Supabase, Auth0)."""
    return {"success": True, "message": "Sign up endpoint - integrate with auth provider"}


@router.post("/login")
def login(request: LoginRequest):
    """Placeholder - returns mock token. Implement with real auth."""
    return {
        "success": True,
        "token": "mock_jwt_token",
        "user": {"email": request.email},
    }

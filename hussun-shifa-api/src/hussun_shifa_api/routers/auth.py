from typing import Any

from fastapi import APIRouter, status

from .. import crud
from ..dependencies import SessionDep
from ..models import AuthResponse, LoginRequest, RegisterRequest

router = APIRouter(prefix="/auth", tags=["auth"])


@router.post("/login", response_model=AuthResponse)
def login(payload: LoginRequest, session: SessionDep) -> Any:
    return crud.authenticate_user(session, payload.email, payload.password)


@router.post(
    "/register",
    response_model=AuthResponse,
    status_code=status.HTTP_201_CREATED,
)
def register(payload: RegisterRequest, session: SessionDep) -> Any:
    return crud.register_customer(session, payload)

from typing import Annotated, Any

from fastapi import APIRouter, Query, status

from .. import crud
from ..dependencies import SessionDep
from ..models import (
    CustomerRead,
    ManufacturerRead,
    PrescriptionCreate,
    PrescriptionRead,
    SoftDeletedItemRead,
)

router = APIRouter(tags=["directory"])


@router.get("/manufacturers", response_model=list[ManufacturerRead])
def list_manufacturers(session: SessionDep) -> Any:
    return crud.list_manufacturers(session)


@router.get("/customers", response_model=list[CustomerRead])
def list_customers(session: SessionDep) -> Any:
    return crud.list_customers(session)


@router.post(
    "/prescriptions",
    response_model=PrescriptionRead,
    status_code=status.HTTP_201_CREATED,
)
def create_prescription(
    payload: PrescriptionCreate, session: SessionDep
) -> Any:
    return crud.create_prescription(session, payload)


@router.get("/soft-deleted-items", response_model=list[SoftDeletedItemRead])
def list_soft_deleted_items(
    session: SessionDep,
    entity_type: str | None = None,
    limit: Annotated[int, Query(ge=1, le=100)] = 20,
    offset: Annotated[int, Query(ge=0)] = 0,
) -> Any:
    return crud.list_soft_deleted_items(
        session, entity_type=entity_type, limit=limit, offset=offset
    )


@router.post(
    "/soft-deleted-items/{archive_id}/restore",
    status_code=status.HTTP_200_OK,
)
def restore_soft_deleted_item(
    archive_id: int, session: SessionDep
) -> dict[str, str]:
    crud.restore_soft_deleted_item(session, archive_id)
    return {"detail": "Medicine restored to its original category"}

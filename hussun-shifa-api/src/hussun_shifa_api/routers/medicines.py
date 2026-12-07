from typing import Annotated, Any

from fastapi import APIRouter, Query, Response, status

from .. import crud
from ..dependencies import MedicineDep, SessionDep
from ..models import MedicineCreate, MedicineRead, MedicineUpdate

router = APIRouter(prefix="/medicines", tags=["medicines"])


@router.get("", response_model=list[MedicineRead])
def list_medicines(
    session: SessionDep,
    category_id: int | None = None,
    search: str | None = None,
    in_stock: bool | None = None,
    requires_prescription: bool | None = None,
    limit: Annotated[int, Query(ge=1, le=100)] = 20,
    offset: Annotated[int, Query(ge=0)] = 0,
) -> Any:
    return crud.list_medicines(
        session,
        category_id=category_id,
        search=search,
        in_stock=in_stock,
        requires_prescription=requires_prescription,
        limit=limit,
        offset=offset,
    )


@router.get("/{medicine_id}", response_model=MedicineRead)
def get_medicine(medicine: MedicineDep) -> Any:
    return medicine


@router.post(
    "", response_model=MedicineRead, status_code=status.HTTP_201_CREATED
)
def create_medicine(payload: MedicineCreate, session: SessionDep) -> Any:
    return crud.create_medicine(session, payload)


@router.patch("/{medicine_id}", response_model=MedicineRead)
def update_medicine(
    medicine: MedicineDep, payload: MedicineUpdate, session: SessionDep
) -> Any:
    return crud.update_medicine(session, medicine, payload)


@router.delete("/{medicine_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_medicine(medicine: MedicineDep, session: SessionDep) -> Response:
    crud.delete_medicine(session, medicine)
    return Response(status_code=status.HTTP_204_NO_CONTENT)

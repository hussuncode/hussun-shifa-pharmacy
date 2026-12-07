from typing import Annotated

from fastapi import Depends, HTTPException, status
from sqlmodel import Session

from . import crud
from .database import get_session
from .models import Medicine, Order

SessionDep = Annotated[Session, Depends(get_session)]


def get_medicine_or_404(medicine_id: int, session: SessionDep) -> Medicine:
    medicine = crud.get_medicine(session, medicine_id)
    if medicine is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Medicine not found"
        )
    return medicine


MedicineDep = Annotated[Medicine, Depends(get_medicine_or_404)]


def get_order_or_404(order_id: int, session: SessionDep) -> Order:
    order = crud.get_order(session, order_id)
    if order is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Order not found"
        )
    return order


OrderDep = Annotated[Order, Depends(get_order_or_404)]

from typing import Any

from fastapi import APIRouter

from .. import crud
from ..dependencies import MedicineDep, SessionDep
from ..models import (
    DrugInteractionRead,
    InteractionCheckRequest,
    InteractionSeverity,
    MedicineBioinformaticsRead,
    MolecularTargetRead,
    PharmacogenomicsRead,
)

router = APIRouter(prefix="/bioinformatics", tags=["bioinformatics"])


@router.get(
    "/medicines/{medicine_id}", response_model=MedicineBioinformaticsRead
)
def get_medicine_bioinformatics(
    medicine: MedicineDep, session: SessionDep
) -> Any:
    return crud.get_medicine_bioinformatics(session, medicine)


@router.get("/targets", response_model=list[MolecularTargetRead])
def list_molecular_targets(
    session: SessionDep, gene_symbol: str | None = None
) -> Any:
    return crud.list_molecular_targets(session, gene_symbol=gene_symbol)


@router.get("/interactions", response_model=list[DrugInteractionRead])
def list_drug_interactions(
    session: SessionDep,
    medicine_id: int | None = None,
    severity: InteractionSeverity | None = None,
) -> Any:
    return crud.list_drug_interactions(
        session, medicine_id=medicine_id, severity=severity
    )


@router.post("/check-interactions", response_model=list[DrugInteractionRead])
def check_drug_interactions(
    payload: InteractionCheckRequest, session: SessionDep
) -> Any:
    return crud.check_drug_interactions(session, payload.medicine_ids)


@router.get("/pharmacogenomics", response_model=list[PharmacogenomicsRead])
def list_pharmacogenomics(
    session: SessionDep,
    medicine_id: int | None = None,
    gene_symbol: str | None = None,
) -> Any:
    return crud.list_pharmacogenomics(
        session, medicine_id=medicine_id, gene_symbol=gene_symbol
    )

from typing import Any

from fastapi import HTTPException, status
from sqlalchemy import or_
from sqlalchemy.orm import selectinload
from sqlmodel import Session, col, select

from .models import (
    Category,
    CategoryCreate,
    Customer,
    DrugInteraction,
    DrugInteractionRead,
    InteractionSeverity,
    Manufacturer,
    Medicine,
    MedicineBioinformaticsRead,
    MedicineCreate,
    MedicineRead,
    MedicineTarget,
    MedicineTargetDetail,
    MedicineUpdate,
    MolecularTarget,
    Order,
    OrderCreate,
    OrderItem,
    OrderStatus,
    OrderUpdate,
    Pharmacogenomics,
    PharmacogenomicsRead,
    Prescription,
    PrescriptionCreate,
    RegisterRequest,
    SoftDeletedItem,
    UserRole,
    utc_now,
)
from .security import hash_password, verify_password


def list_categories(session: Session) -> list[Category]:
    statement = select(Category).order_by(col(Category.category_id))
    return list(session.exec(statement).all())


def get_category(session: Session, category_id: int) -> Category | None:
    return session.get(Category, category_id)


def create_category(session: Session, payload: CategoryCreate) -> Category:
    category = Category.model_validate(payload)
    session.add(category)
    session.commit()
    session.refresh(category)
    return category


def list_manufacturers(session: Session) -> list[Manufacturer]:
    statement = select(Manufacturer).order_by(col(Manufacturer.manufacturer_id))
    return list(session.exec(statement).all())


def list_customers(session: Session) -> list[Customer]:
    statement = select(Customer).order_by(col(Customer.customer_id))
    return list(session.exec(statement).all())


def authenticate_user(
    session: Session, email: str, password: str
) -> Customer:
    normalized = email.strip().lower()
    statement = select(Customer).where(col(Customer.email).ilike(normalized))
    user = session.exec(statement).first()
    if user is None or not verify_password(password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password",
        )
    return user


def register_customer(session: Session, payload: RegisterRequest) -> Customer:
    normalized = payload.email.strip().lower()
    existing = session.exec(
        select(Customer).where(col(Customer.email).ilike(normalized))
    ).first()
    if existing is not None:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="An account with this email already exists",
        )
    customer = Customer(
        full_name=payload.full_name.strip(),
        email=normalized,
        phone=payload.phone.strip(),
        city=payload.city.strip(),
        allergies=payload.allergies.strip() if payload.allergies else None,
        role=UserRole.customer,
        password_hash=hash_password(payload.password),
    )
    session.add(customer)
    session.commit()
    session.refresh(customer)
    return customer


def _deleted_ids_subquery(entity_type: str) -> Any:
    return select(SoftDeletedItem.entity_id).where(
        SoftDeletedItem.entity_type == entity_type
    )


def list_medicines(
    session: Session,
    *,
    category_id: int | None = None,
    search: str | None = None,
    in_stock: bool | None = None,
    requires_prescription: bool | None = None,
    limit: int = 20,
    offset: int = 0,
) -> list[Medicine]:
    statement = select(Medicine).where(
        col(Medicine.is_discontinued).is_(False),
        col(Medicine.medicine_id).not_in(_deleted_ids_subquery("medicine")),
    )

    if category_id is not None:
        statement = statement.where(Medicine.category_id == category_id)
    if search is not None:
        pattern = f"%{search}%"
        statement = statement.where(
            or_(
                col(Medicine.brand_name).ilike(pattern),
                col(Medicine.generic_name).ilike(pattern),
            )
        )
    if in_stock is True:
        statement = statement.where(Medicine.stock_quantity > 0)
    if in_stock is False:
        statement = statement.where(Medicine.stock_quantity == 0)
    if requires_prescription is not None:
        statement = statement.where(
            Medicine.requires_prescription == requires_prescription
        )

    statement = (
        statement.order_by(col(Medicine.medicine_id))
        .offset(offset)
        .limit(limit)
    )
    return list(session.exec(statement).all())


def get_medicine(session: Session, medicine_id: int) -> Medicine | None:
    statement = select(Medicine).where(
        Medicine.medicine_id == medicine_id,
        col(Medicine.is_discontinued).is_(False),
        col(Medicine.medicine_id).not_in(_deleted_ids_subquery("medicine")),
    )
    return session.exec(statement).first()


def create_medicine(session: Session, payload: MedicineCreate) -> Medicine:
    medicine = Medicine.model_validate(payload)
    session.add(medicine)
    session.commit()
    session.refresh(medicine)
    return medicine


def update_medicine(
    session: Session, medicine: Medicine, payload: MedicineUpdate
) -> Medicine:
    medicine.sqlmodel_update(payload.model_dump(exclude_unset=True))
    session.add(medicine)
    session.commit()
    session.refresh(medicine)
    return medicine


def archive_deleted_item(
    session: Session,
    *,
    entity_type: str,
    entity_id: int,
    payload: dict[str, Any],
) -> SoftDeletedItem:
    archived = SoftDeletedItem(
        entity_type=entity_type,
        entity_id=entity_id,
        payload=payload,
    )
    session.add(archived)
    return archived


def list_soft_deleted_items(
    session: Session,
    *,
    entity_type: str | None = None,
    limit: int = 20,
    offset: int = 0,
) -> list[SoftDeletedItem]:
    statement = select(SoftDeletedItem)
    if entity_type is not None:
        statement = statement.where(SoftDeletedItem.entity_type == entity_type)
    statement = (
        statement.order_by(col(SoftDeletedItem.deleted_at).desc())
        .offset(offset)
        .limit(limit)
    )
    return list(session.exec(statement).all())


def delete_medicine(session: Session, medicine: Medicine) -> None:
    assert medicine.medicine_id is not None
    medicine.is_discontinued = True
    session.add(medicine)
    archive_deleted_item(
        session,
        entity_type="medicine",
        entity_id=medicine.medicine_id,
        payload=medicine.model_dump(mode="json"),
    )
    session.commit()


def restore_soft_deleted_item(
    session: Session, archive_id: int
) -> SoftDeletedItem:
    archived = session.get(SoftDeletedItem, archive_id)
    if archived is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Archived item not found",
        )
    if archived.entity_type != "medicine":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Only archived medicines can be restored",
        )

    medicine = session.get(Medicine, archived.entity_id)
    if medicine is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Original medicine row not found",
        )

    medicine.is_discontinued = False
    session.add(medicine)
    session.delete(archived)
    session.commit()
    return archived


def list_orders(
    session: Session,
    *,
    customer_id: int | None = None,
    order_status: OrderStatus | None = None,
    limit: int = 20,
    offset: int = 0,
) -> list[Order]:
    statement = (
        select(Order)
        .options(selectinload(Order.customer))  # type: ignore[arg-type]
        .where(col(Order.order_id).not_in(_deleted_ids_subquery("order")))
    )

    if customer_id is not None:
        statement = statement.where(Order.customer_id == customer_id)
    if order_status is not None:
        statement = statement.where(Order.status == order_status)

    statement = (
        statement.order_by(col(Order.order_id).desc())
        .offset(offset)
        .limit(limit)
    )
    return list(session.exec(statement).all())


def get_order(session: Session, order_id: int) -> Order | None:
    statement = (
        select(Order)
        .options(
            selectinload(Order.customer),  # type: ignore[arg-type]
            selectinload(Order.items).selectinload(OrderItem.medicine),  # type: ignore[arg-type]
        )
        .where(
            Order.order_id == order_id,
            col(Order.order_id).not_in(_deleted_ids_subquery("order")),
        )
    )
    return session.exec(statement).first()


def create_prescription(
    session: Session, payload: PrescriptionCreate
) -> Prescription:
    customer = session.get(Customer, payload.customer_id)
    if customer is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Customer not found"
        )
    prescription = Prescription(
        customer_id=payload.customer_id,
        doctor_name=payload.doctor_name.strip(),
        notes=payload.notes.strip() if payload.notes else None,
    )
    session.add(prescription)
    session.commit()
    session.refresh(prescription)
    return prescription


def create_order(session: Session, payload: OrderCreate) -> Order:
    customer = session.get(Customer, payload.customer_id)
    if customer is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Customer not found"
        )

    if payload.prescription_id is not None:
        rx = session.get(Prescription, payload.prescription_id)
        if rx is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Prescription not found",
            )

    order = Order(
        customer_id=payload.customer_id,
        prescription_id=payload.prescription_id,
        delivery_fee=payload.delivery_fee,
    )
    session.add(order)
    session.flush()
    assert order.order_id is not None

    for item in payload.items:
        medicine = get_medicine(session, item.medicine_id)
        if medicine is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Medicine {item.medicine_id} not found",
            )
        if medicine.requires_prescription and payload.prescription_id is None:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=(
                    f"A doctor's prescription is required for "
                    f"{medicine.brand_name}."
                ),
            )
        if medicine.stock_quantity < item.quantity:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Not enough stock for {medicine.brand_name}",
            )
        medicine.stock_quantity -= item.quantity
        session.add(medicine)

        order_item = OrderItem(
            order_id=order.order_id,
            medicine_id=item.medicine_id,
            quantity=item.quantity,
            unit_price=medicine.unit_price,
        )
        session.add(order_item)

    session.commit()
    created = get_order(session, order.order_id)
    assert created is not None
    return created


def update_order(
    session: Session, order: Order, payload: OrderUpdate
) -> Order:
    order.status = payload.status
    if payload.status == OrderStatus.delivered:
        if order.delivered_at is None:
            order.delivered_at = utc_now()
    else:
        order.delivered_at = None

    session.add(order)
    session.commit()
    assert order.order_id is not None
    updated = get_order(session, order.order_id)
    assert updated is not None
    return updated


def delete_order(session: Session, order: Order) -> None:
    if order.status not in {OrderStatus.pending, OrderStatus.cancelled}:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Only pending or cancelled orders can be deleted",
        )

    assert order.order_id is not None
    if order.status == OrderStatus.pending:
        for item in order.items:
            medicine = session.get(Medicine, item.medicine_id)
            if medicine is not None:
                medicine.stock_quantity += item.quantity
                session.add(medicine)

    snapshot: dict[str, Any] = {
        "order_id": order.order_id,
        "customer_id": order.customer_id,
        "customer_name": order.customer_name,
        "prescription_id": order.prescription_id,
        "status": str(order.status),
        "ordered_at": order.ordered_at.isoformat(),
        "delivered_at": (
            order.delivered_at.isoformat() if order.delivered_at else None
        ),
        "delivery_fee": str(order.delivery_fee),
        "items_total": str(order.items_total),
        "items": [
            {
                "order_item_id": item.order_item_id,
                "medicine_id": item.medicine_id,
                "medicine_name": item.medicine_name,
                "quantity": item.quantity,
                "unit_price": str(item.unit_price),
                "line_total": str(item.line_total),
            }
            for item in order.items
        ],
    }
    archive_deleted_item(
        session,
        entity_type="order",
        entity_id=order.order_id,
        payload=snapshot,
    )
    session.delete(order)
    session.commit()


# ---------------------------------------------------------------------------
# Bioinformatics & Pharmacogenomics Queries
# ---------------------------------------------------------------------------


def list_molecular_targets(
    session: Session, *, gene_symbol: str | None = None
) -> list[MolecularTarget]:
    statement = select(MolecularTarget)
    if gene_symbol is not None:
        statement = statement.where(
            col(MolecularTarget.gene_symbol).ilike(f"%{gene_symbol}%")
        )
    statement = statement.order_by(col(MolecularTarget.target_id))
    return list(session.exec(statement).all())


def _build_interaction_reads(
    session: Session, rows: list[DrugInteraction]
) -> list[DrugInteractionRead]:
    if not rows:
        return []
    med_ids = {r.medicine_a_id for r in rows} | {r.medicine_b_id for r in rows}
    meds = session.exec(
        select(Medicine).where(col(Medicine.medicine_id).in_(med_ids))
    ).all()
    name_map = {m.medicine_id: m.brand_name for m in meds}

    result: list[DrugInteractionRead] = []
    for row in rows:
        assert row.interaction_id is not None
        result.append(
            DrugInteractionRead(
                interaction_id=row.interaction_id,
                medicine_a_id=row.medicine_a_id,
                medicine_a_name=name_map.get(
                    row.medicine_a_id, f"Medicine #{row.medicine_a_id}"
                ),
                medicine_b_id=row.medicine_b_id,
                medicine_b_name=name_map.get(
                    row.medicine_b_id, f"Medicine #{row.medicine_b_id}"
                ),
                severity=row.severity,
                clinical_effect=row.clinical_effect,
            )
        )
    return result


def list_drug_interactions(
    session: Session,
    *,
    medicine_id: int | None = None,
    severity: InteractionSeverity | None = None,
) -> list[DrugInteractionRead]:
    statement = select(DrugInteraction)
    if medicine_id is not None:
        statement = statement.where(
            or_(
                DrugInteraction.medicine_a_id == medicine_id,
                DrugInteraction.medicine_b_id == medicine_id,
            )
        )
    if severity is not None:
        statement = statement.where(DrugInteraction.severity == severity)
    statement = statement.order_by(col(DrugInteraction.interaction_id))
    rows = list(session.exec(statement).all())
    return _build_interaction_reads(session, rows)


def check_drug_interactions(
    session: Session, medicine_ids: list[int]
) -> list[DrugInteractionRead]:
    unique_ids = sorted(set(medicine_ids))
    if len(unique_ids) < 2:
        return []
    statement = select(DrugInteraction).where(
        col(DrugInteraction.medicine_a_id).in_(unique_ids),
        col(DrugInteraction.medicine_b_id).in_(unique_ids),
    )
    rows = list(session.exec(statement).all())
    return _build_interaction_reads(session, rows)


def list_pharmacogenomics(
    session: Session,
    *,
    medicine_id: int | None = None,
    gene_symbol: str | None = None,
) -> list[Pharmacogenomics]:
    statement = select(Pharmacogenomics)
    if medicine_id is not None:
        statement = statement.where(Pharmacogenomics.medicine_id == medicine_id)
    if gene_symbol is not None:
        statement = statement.where(
            col(Pharmacogenomics.gene_symbol).ilike(f"%{gene_symbol}%")
        )
    statement = statement.order_by(col(Pharmacogenomics.pgx_id))
    return list(session.exec(statement).all())


def get_medicine_bioinformatics(
    session: Session, medicine: Medicine
) -> MedicineBioinformaticsRead:
    assert medicine.medicine_id is not None
    target_links = session.exec(
        select(MedicineTarget)
        .options(selectinload(MedicineTarget.target))  # type: ignore[arg-type]
        .where(MedicineTarget.medicine_id == medicine.medicine_id)
    ).all()

    targets = [
        MedicineTargetDetail(
            target_id=link.target_id,
            gene_symbol=link.target.gene_symbol,
            protein_name=link.target.protein_name,
            uniprot_id=link.target.uniprot_id,
            pathway=link.target.pathway,
            organism=link.target.organism,
            action_type=link.action_type,
            mechanism_of_action=link.mechanism_of_action,
        )
        for link in target_links
    ]

    interactions = list_drug_interactions(
        session, medicine_id=medicine.medicine_id
    )
    pgx_rows = list_pharmacogenomics(
        session, medicine_id=medicine.medicine_id
    )
    pgx_reads = [PharmacogenomicsRead.model_validate(row) for row in pgx_rows]

    return MedicineBioinformaticsRead(
        medicine=MedicineRead.model_validate(medicine),
        targets=targets,
        interactions=interactions,
        pharmacogenomics=pgx_reads,
    )

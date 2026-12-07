from datetime import UTC, datetime
from decimal import Decimal
from enum import StrEnum
from typing import Annotated, Any

from pydantic import StringConstraints
from sqlalchemy import DateTime, Text
from sqlalchemy.dialects.postgresql import JSONB
from sqlmodel import Field, Relationship, SQLModel


def utc_now() -> datetime:
    return datetime.now(UTC)


# ---------------------------------------------------------------------------
# Categories
# ---------------------------------------------------------------------------

CategoryName = Annotated[
    str,
    StringConstraints(strip_whitespace=True, min_length=2),
]


class CategoryBase(SQLModel):
    name: CategoryName = Field(sa_type=Text)
    description: str | None = Field(default=None, sa_type=Text)
    img_url: str | None = Field(default=None, sa_type=Text)


class Category(CategoryBase, table=True):
    __tablename__ = "categories"

    category_id: int | None = Field(default=None, primary_key=True)
    name: CategoryName = Field(sa_type=Text, unique=True)


class CategoryCreate(CategoryBase):
    pass


class CategoryRead(CategoryBase):
    category_id: int


# ---------------------------------------------------------------------------
# Manufacturers
# ---------------------------------------------------------------------------


class ManufacturerBase(SQLModel):
    name: str = Field(sa_type=Text)
    country: str = Field(sa_type=Text)
    gmp_certified: bool = True
    contact_email: str | None = Field(default=None, sa_type=Text)


class Manufacturer(ManufacturerBase, table=True):
    __tablename__ = "manufacturers"

    manufacturer_id: int | None = Field(default=None, primary_key=True)
    name: str = Field(sa_type=Text, unique=True)


class ManufacturerRead(ManufacturerBase):
    manufacturer_id: int


# ---------------------------------------------------------------------------
# Medicines
# ---------------------------------------------------------------------------


class DosageForm(StrEnum):
    tablet = "tablet"
    capsule = "capsule"
    syrup = "syrup"
    injection = "injection"
    cream = "cream"
    inhaler = "inhaler"
    drops = "drops"
    sachet = "sachet"
    device = "device"


MedicineName = Annotated[
    str,
    StringConstraints(strip_whitespace=True, min_length=2),
]


class MedicineBase(SQLModel):
    brand_name: MedicineName = Field(sa_type=Text)
    generic_name: MedicineName = Field(sa_type=Text)
    category_id: int = Field(foreign_key="categories.category_id")
    manufacturer_id: int = Field(foreign_key="manufacturers.manufacturer_id")
    dosage_form: DosageForm = Field(sa_type=Text)
    strength: str = Field(sa_type=Text)
    unit_price: Decimal = Field(max_digits=10, decimal_places=2, ge=0)
    stock_quantity: int = Field(default=0, ge=0)
    requires_prescription: bool = False
    atc_code: str | None = Field(default=None, sa_type=Text)
    drugbank_id: str | None = Field(default=None, sa_type=Text)
    pubchem_cid: int | None = None
    is_discontinued: bool = False


class Medicine(MedicineBase, table=True):
    __tablename__ = "medicines"

    medicine_id: int | None = Field(default=None, primary_key=True)
    sku: str = Field(sa_type=Text, unique=True)


class MedicineCreate(MedicineBase):
    sku: str = Field(min_length=3)


class MedicineUpdate(SQLModel):
    brand_name: MedicineName | None = None
    generic_name: MedicineName | None = None
    category_id: int | None = None
    manufacturer_id: int | None = None
    dosage_form: DosageForm | None = None
    strength: str | None = None
    unit_price: Decimal | None = Field(
        default=None, max_digits=10, decimal_places=2, ge=0
    )
    stock_quantity: int | None = Field(default=None, ge=0)
    requires_prescription: bool | None = None
    atc_code: str | None = None
    drugbank_id: str | None = None
    pubchem_cid: int | None = None
    is_discontinued: bool | None = None


class MedicineRead(MedicineBase):
    medicine_id: int
    sku: str


# ---------------------------------------------------------------------------
# Customers & Prescriptions
# ---------------------------------------------------------------------------


class UserRole(StrEnum):
    customer = "customer"
    admin = "admin"


class CustomerBase(SQLModel):
    full_name: str = Field(sa_type=Text)
    email: str = Field(sa_type=Text)
    phone: str = Field(sa_type=Text)
    city: str = Field(sa_type=Text)
    allergies: str | None = Field(default=None, sa_type=Text)


class Customer(CustomerBase, table=True):
    __tablename__ = "customers"

    customer_id: int | None = Field(default=None, primary_key=True)
    email: str = Field(sa_type=Text, unique=True)
    role: UserRole = Field(default=UserRole.customer, sa_type=Text)
    password_hash: str = Field(default="", sa_type=Text)


class CustomerRead(CustomerBase):
    customer_id: int
    role: UserRole


class LoginRequest(SQLModel):
    email: str
    password: str


class RegisterRequest(CustomerBase):
    password: str = Field(min_length=4)


class AuthResponse(SQLModel):
    customer_id: int
    full_name: str
    email: str
    role: UserRole
    city: str
    allergies: str | None = None


class PrescriptionStatus(StrEnum):
    active = "active"
    filled = "filled"
    expired = "expired"
    cancelled = "cancelled"


class PrescriptionBase(SQLModel):
    customer_id: int = Field(foreign_key="customers.customer_id")
    doctor_name: str = Field(sa_type=Text)
    notes: str | None = Field(default=None, sa_type=Text)
    status: PrescriptionStatus = Field(
        default=PrescriptionStatus.active, sa_type=Text
    )


class Prescription(PrescriptionBase, table=True):
    __tablename__ = "prescriptions"

    prescription_id: int | None = Field(default=None, primary_key=True)
    issued_at: datetime = Field(
        default_factory=utc_now, sa_type=DateTime(timezone=True)
    )


class PrescriptionCreate(SQLModel):
    customer_id: int
    doctor_name: str = Field(min_length=2)
    notes: str | None = None


class PrescriptionRead(PrescriptionBase):
    prescription_id: int
    issued_at: datetime


# ---------------------------------------------------------------------------
# Orders & Order Items
# ---------------------------------------------------------------------------


class OrderStatus(StrEnum):
    pending = "pending"
    confirmed = "confirmed"
    dispatched = "dispatched"
    delivered = "delivered"
    cancelled = "cancelled"


class Order(SQLModel, table=True):
    __tablename__ = "orders"

    order_id: int | None = Field(default=None, primary_key=True)
    customer_id: int = Field(foreign_key="customers.customer_id")
    prescription_id: int | None = Field(
        default=None,
        foreign_key="prescriptions.prescription_id",
        ondelete="SET NULL",
    )
    status: OrderStatus = Field(default=OrderStatus.pending, sa_type=Text)
    ordered_at: datetime = Field(
        default_factory=utc_now, sa_type=DateTime(timezone=True)
    )
    delivered_at: datetime | None = Field(
        default=None, sa_type=DateTime(timezone=True)
    )
    delivery_fee: Decimal = Field(
        default=Decimal("150.00"), max_digits=10, decimal_places=2, ge=0
    )

    customer: Customer = Relationship()
    items: list["OrderItem"] = Relationship(
        back_populates="order", cascade_delete=True
    )

    @property
    def customer_name(self) -> str:
        return self.customer.full_name

    @property
    def items_total(self) -> Decimal:
        return sum((item.line_total for item in self.items), Decimal("0"))


class OrderItemBase(SQLModel):
    medicine_id: int = Field(foreign_key="medicines.medicine_id")
    quantity: int = Field(gt=0)


class OrderItemCreate(OrderItemBase):
    pass


class OrderItem(OrderItemBase, table=True):
    __tablename__ = "order_items"

    order_item_id: int | None = Field(default=None, primary_key=True)
    order_id: int = Field(foreign_key="orders.order_id", ondelete="CASCADE")
    unit_price: Decimal = Field(max_digits=10, decimal_places=2, ge=0)

    order: Order = Relationship(back_populates="items")
    medicine: Medicine = Relationship()

    @property
    def medicine_name(self) -> str:
        return self.medicine.brand_name

    @property
    def line_total(self) -> Decimal:
        return self.unit_price * self.quantity


class OrderItemRead(OrderItemBase):
    order_item_id: int
    medicine_name: str
    unit_price: Decimal
    line_total: Decimal


class OrderCreate(SQLModel):
    customer_id: int
    prescription_id: int | None = None
    delivery_fee: Decimal = Field(
        default=Decimal("150.00"), max_digits=10, decimal_places=2, ge=0
    )
    items: list[OrderItemCreate] = Field(min_length=1)


class OrderUpdate(SQLModel):
    status: OrderStatus


class OrderRead(SQLModel):
    order_id: int
    customer_id: int
    customer_name: str
    prescription_id: int | None
    status: OrderStatus
    ordered_at: datetime
    delivered_at: datetime | None
    delivery_fee: Decimal


class OrderReadWithItems(OrderRead):
    items: list[OrderItemRead]
    items_total: Decimal


# ---------------------------------------------------------------------------
# Soft-Deleted Archive
# ---------------------------------------------------------------------------


class SoftDeletedItem(SQLModel, table=True):
    __tablename__ = "soft_deleted_items"

    archive_id: int | None = Field(default=None, primary_key=True)
    entity_type: str = Field(sa_type=Text)
    entity_id: int
    payload: dict[str, Any] = Field(default_factory=dict, sa_type=JSONB)
    deleted_at: datetime = Field(
        default_factory=utc_now, sa_type=DateTime(timezone=True)
    )


class SoftDeletedItemRead(SQLModel):
    archive_id: int
    entity_type: str
    entity_id: int
    payload: dict[str, Any]
    deleted_at: datetime


# ---------------------------------------------------------------------------
# Bioinformatics & Pharmacogenomics
# ---------------------------------------------------------------------------


class ActionType(StrEnum):
    inhibitor = "inhibitor"
    agonist = "agonist"
    antagonist = "antagonist"
    modulator = "modulator"
    binder = "binder"


class MolecularTargetBase(SQLModel):
    gene_symbol: str = Field(sa_type=Text)
    protein_name: str = Field(sa_type=Text)
    uniprot_id: str = Field(sa_type=Text)
    pathway: str = Field(sa_type=Text)
    organism: str = Field(default="Homo sapiens", sa_type=Text)


class MolecularTarget(MolecularTargetBase, table=True):
    __tablename__ = "molecular_targets"

    target_id: int | None = Field(default=None, primary_key=True)
    uniprot_id: str = Field(sa_type=Text, unique=True)


class MolecularTargetRead(MolecularTargetBase):
    target_id: int


class MedicineTarget(SQLModel, table=True):
    __tablename__ = "medicine_targets"

    medicine_id: int = Field(
        foreign_key="medicines.medicine_id", primary_key=True
    )
    target_id: int = Field(
        foreign_key="molecular_targets.target_id", primary_key=True
    )
    action_type: ActionType = Field(sa_type=Text)
    mechanism_of_action: str = Field(sa_type=Text)

    target: MolecularTarget = Relationship()


class MedicineTargetDetail(SQLModel):
    target_id: int
    gene_symbol: str
    protein_name: str
    uniprot_id: str
    pathway: str
    organism: str
    action_type: ActionType
    mechanism_of_action: str


class InteractionSeverity(StrEnum):
    mild = "mild"
    moderate = "moderate"
    severe = "severe"


class DrugInteraction(SQLModel, table=True):
    __tablename__ = "drug_interactions"

    interaction_id: int | None = Field(default=None, primary_key=True)
    medicine_a_id: int = Field(foreign_key="medicines.medicine_id")
    medicine_b_id: int = Field(foreign_key="medicines.medicine_id")
    severity: InteractionSeverity = Field(sa_type=Text)
    clinical_effect: str = Field(sa_type=Text)


class DrugInteractionRead(SQLModel):
    interaction_id: int
    medicine_a_id: int
    medicine_a_name: str
    medicine_b_id: int
    medicine_b_name: str
    severity: InteractionSeverity
    clinical_effect: str


class Pharmacogenomics(SQLModel, table=True):
    __tablename__ = "pharmacogenomics"

    pgx_id: int | None = Field(default=None, primary_key=True)
    medicine_id: int = Field(foreign_key="medicines.medicine_id")
    gene_symbol: str = Field(sa_type=Text)
    variant_allele: str = Field(sa_type=Text)
    phenotype: str = Field(sa_type=Text)
    dosing_recommendation: str = Field(sa_type=Text)


class PharmacogenomicsRead(SQLModel):
    pgx_id: int
    medicine_id: int
    gene_symbol: str
    variant_allele: str
    phenotype: str
    dosing_recommendation: str


class MedicineBioinformaticsRead(SQLModel):
    medicine: MedicineRead
    targets: list[MedicineTargetDetail]
    interactions: list[DrugInteractionRead]
    pharmacogenomics: list[PharmacogenomicsRead]


class InteractionCheckRequest(SQLModel):
    medicine_ids: list[int] = Field(min_length=2)

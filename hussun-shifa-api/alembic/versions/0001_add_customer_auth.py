"""add customer role and password_hash columns

Revision ID: 0001_add_customer_auth
Revises:
Create Date: 2026-12-07 15:45:00

"""
from typing import Sequence, Union

import sqlalchemy as sa
from alembic import op

from hussun_shifa_api.security import hash_password

revision: str = "0001_add_customer_auth"
down_revision: Union[str, Sequence[str], None] = None
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """Add role and password_hash to customers and seed demo credentials."""
    op.add_column(
        "customers",
        sa.Column(
            "role",
            sa.Text(),
            nullable=False,
            server_default="customer",
        ),
    )
    op.add_column(
        "customers",
        sa.Column(
            "password_hash",
            sa.Text(),
            nullable=False,
            server_default="",
        ),
    )

    demo_customer_hash = hash_password("demo123")
    admin_hash = hash_password("admin123")

    conn = op.get_bind()
    conn.execute(
        sa.text(
            "UPDATE customers SET password_hash = :pw WHERE password_hash = ''"
        ),
        {"pw": demo_customer_hash},
    )
    conn.execute(
        sa.text(
            """
            INSERT INTO customers (
                full_name, email, phone, city, allergies, role, password_hash
            )
            VALUES (
                'Dr. Hussun (Pharmacist Admin)',
                'admin@hussunshifa.com',
                '+92-300-0000000',
                'Lahore',
                NULL,
                'admin',
                :pw
            )
            ON CONFLICT (email) DO UPDATE
            SET role = 'admin', password_hash = EXCLUDED.password_hash
            """
        ),
        {"pw": admin_hash},
    )


def downgrade() -> None:
    """Remove seeded admin and auth columns."""
    op.execute(
        sa.text("DELETE FROM customers WHERE email = 'admin@hussunshifa.com'")
    )
    op.drop_column("customers", "password_hash")
    op.drop_column("customers", "role")

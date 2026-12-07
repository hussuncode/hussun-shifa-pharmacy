"""populate category img_url values

Revision ID: 0002_category_img_urls
Revises: 0001_add_customer_auth
Create Date: 2026-12-07 17:25:00

"""
from typing import Sequence, Union

import sqlalchemy as sa
from alembic import op

revision: str = "0002_category_img_urls"
down_revision: Union[str, Sequence[str], None] = "0001_add_customer_auth"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """Set img_url for categories 1..12 to local images/*.jpeg."""
    conn = op.get_bind()
    for category_id in range(1, 13):
        conn.execute(
            sa.text(
                "UPDATE categories SET img_url = :img_url "
                "WHERE category_id = :category_id"
            ),
            {
                "img_url": f"images/{category_id}.jpeg",
                "category_id": category_id,
            },
        )


def downgrade() -> None:
    """Reset img_url for categories 1..12 back to NULL."""
    conn = op.get_bind()
    conn.execute(
        sa.text(
            "UPDATE categories SET img_url = NULL "
            "WHERE category_id BETWEEN 1 AND 12"
        )
    )

"""add dealer geo and headquarters fields

Revision ID: 003_add_dealer_geo_fields
Revises: 002_add_auth_fields
Create Date: 2026-12-05 19:12:00.000000
"""

from alembic import op
import sqlalchemy as sa

revision = "003_add_dealer_geo_fields"
down_revision = "002_add_auth_fields"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.add_column("dealers", sa.Column("city", sa.String(length=64), nullable=True))
    op.add_column("dealers", sa.Column("latitude", sa.Float(), nullable=True))
    op.add_column("dealers", sa.Column("longitude", sa.Float(), nullable=True))
    op.add_column(
        "dealers",
        sa.Column("is_headquarters", sa.Boolean(), nullable=False, server_default=sa.false()),
    )


def downgrade() -> None:
    op.drop_column("dealers", "is_headquarters")
    op.drop_column("dealers", "longitude")
    op.drop_column("dealers", "latitude")
    op.drop_column("dealers", "city")

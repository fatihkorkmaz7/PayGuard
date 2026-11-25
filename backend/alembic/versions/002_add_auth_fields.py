"""add auth reset and 2fa fields

Revision ID: 002_add_auth_fields
Revises: 001_initial_schema
Create Date: 2026-11-25 00:01:00.000000
"""

from alembic import op
import sqlalchemy as sa

revision = "002_add_auth_fields"
down_revision = "001_initial_schema"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.add_column("users", sa.Column("reset_token_hash", sa.String(length=255), nullable=True))
    op.add_column("users", sa.Column("reset_token_expires_at", sa.DateTime(timezone=True), nullable=True))
    op.add_column("users", sa.Column("twofa_code_hash", sa.String(length=255), nullable=True))
    op.add_column("users", sa.Column("twofa_expires_at", sa.DateTime(timezone=True), nullable=True))


def downgrade() -> None:
    op.drop_column("users", "twofa_expires_at")
    op.drop_column("users", "twofa_code_hash")
    op.drop_column("users", "reset_token_expires_at")
    op.drop_column("users", "reset_token_hash")

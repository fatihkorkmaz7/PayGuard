"""initial schema

Revision ID: 001_initial_schema
Revises: 
Create Date: 2026-11-25 00:00:00.000000
"""

from alembic import op
import sqlalchemy as sa


revision = "001_initial_schema"
down_revision = None
branch_labels = None
depends_on = None


def upgrade() -> None:
    company_status = sa.Enum("ACTIVE", "SUSPENDED", name="company_status")
    dealer_status = sa.Enum("ACTIVE", "FROZEN", name="dealer_status")
    user_role = sa.Enum(
        "SUPER_ADMIN", "HQ_ADMIN", "RISK_ADMIN", "AUDITOR", "DEALER_MANAGER", "DEALER_OPERATOR", name="user_role"
    )
    wallet_status = sa.Enum("ACTIVE", "FROZEN", name="wallet_status")
    transfer_type = sa.Enum("TOPUP", "B2B_TRANSFER", "BATCH_TOPUP", "REVERSAL", name="transfer_type")
    transfer_status = sa.Enum(
        "SUCCESS", "PENDING_APPROVAL", "RISK_REJECTED", "REJECTED", "FAILED", name="transfer_status"
    )
    ledger_direction = sa.Enum("CREDIT", "DEBIT", name="ledger_direction")

    op.create_table(
        "companies",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("company_code", sa.String(length=32), nullable=False),
        sa.Column("name", sa.String(length=255), nullable=False),
        sa.Column("tax_number", sa.String(length=32), nullable=True),
        sa.Column("status", company_status, nullable=False, server_default="ACTIVE"),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
        sa.UniqueConstraint("company_code"),
    )
    op.create_index("ix_companies_company_code", "companies", ["company_code"])

    op.create_table(
        "dealers",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("company_id", sa.Integer(), sa.ForeignKey("companies.id", ondelete="RESTRICT"), nullable=False),
        sa.Column("dealer_code", sa.String(length=64), nullable=False),
        sa.Column("name", sa.String(length=255), nullable=False),
        sa.Column("region", sa.String(length=128), nullable=True),
        sa.Column("status", dealer_status, nullable=False, server_default="ACTIVE"),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
        sa.UniqueConstraint("company_id", "dealer_code", name="uq_dealers_company_dealer_code"),
    )
    op.create_index("ix_dealers_company_id", "dealers", ["company_id"])

    op.create_table(
        "users",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("company_id", sa.Integer(), sa.ForeignKey("companies.id", ondelete="RESTRICT"), nullable=False),
        sa.Column("dealer_id", sa.Integer(), sa.ForeignKey("dealers.id", ondelete="SET NULL"), nullable=True),
        sa.Column("email", sa.String(length=255), nullable=False),
        sa.Column("password_hash", sa.String(length=255), nullable=False),
        sa.Column("role", user_role, nullable=False),
        sa.Column("failed_login_count", sa.Integer(), nullable=False, server_default="0"),
        sa.Column("locked_until", sa.DateTime(timezone=True), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
        sa.UniqueConstraint("email"),
    )
    op.create_index("ix_users_company_id", "users", ["company_id"])
    op.create_index("ix_users_dealer_id", "users", ["dealer_id"])
    op.create_index("ix_users_email", "users", ["email"])

    op.create_table(
        "wallets",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("company_id", sa.Integer(), sa.ForeignKey("companies.id", ondelete="RESTRICT"), nullable=False),
        sa.Column("dealer_id", sa.Integer(), sa.ForeignKey("dealers.id", ondelete="RESTRICT"), nullable=True),
        sa.Column("balance", sa.Numeric(18, 2), nullable=False, server_default="0.00"),
        sa.Column("reserved_balance", sa.Numeric(18, 2), nullable=False, server_default="0.00"),
        sa.Column("currency", sa.String(length=3), nullable=False, server_default="TRY"),
        sa.Column("status", wallet_status, nullable=False, server_default="ACTIVE"),
        sa.Column("updated_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
        sa.CheckConstraint("balance >= 0", name="ck_wallet_balance_non_negative"),
        sa.CheckConstraint("reserved_balance >= 0", name="ck_wallet_reserved_non_negative"),
        sa.UniqueConstraint("dealer_id"),
    )
    op.create_index("ix_wallets_company_id", "wallets", ["company_id"])
    op.create_index("ix_wallets_dealer_id", "wallets", ["dealer_id"])

    op.create_table(
        "transfers",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("company_id", sa.Integer(), sa.ForeignKey("companies.id", ondelete="RESTRICT"), nullable=False),
        sa.Column("idempotency_key", sa.Uuid(), nullable=False),
        sa.Column("type", transfer_type, nullable=False),
        sa.Column("sender_wallet_id", sa.Integer(), sa.ForeignKey("wallets.id", ondelete="RESTRICT"), nullable=True),
        sa.Column("receiver_wallet_id", sa.Integer(), sa.ForeignKey("wallets.id", ondelete="RESTRICT"), nullable=True),
        sa.Column("amount", sa.Numeric(18, 2), nullable=False),
        sa.Column("status", transfer_status, nullable=False),
        sa.Column("rejection_reason", sa.String(length=512), nullable=True),
        sa.Column("initiated_by", sa.Integer(), sa.ForeignKey("users.id", ondelete="SET NULL"), nullable=True),
        sa.Column("approved_by", sa.Integer(), sa.ForeignKey("users.id", ondelete="SET NULL"), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
        sa.CheckConstraint("amount > 0", name="ck_transfer_amount_positive"),
    )
    op.create_index("ix_transfers_company_id", "transfers", ["company_id"])
    op.create_index("ix_transfers_sender_wallet_id", "transfers", ["sender_wallet_id"])
    op.create_index("ix_transfers_receiver_wallet_id", "transfers", ["receiver_wallet_id"])
    op.create_index("uq_transfers_company_idempotency", "transfers", ["company_id", "idempotency_key"], unique=True)
    op.create_index("idx_transfers_velocity", "transfers", ["company_id", "sender_wallet_id", "status", "created_at"])

    op.create_table(
        "whitelisted_accounts",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("company_id", sa.Integer(), sa.ForeignKey("companies.id", ondelete="RESTRICT"), nullable=False),
        sa.Column("dealer_id", sa.Integer(), sa.ForeignKey("dealers.id", ondelete="CASCADE"), nullable=False),
        sa.Column("target_wallet_id", sa.Integer(), sa.ForeignKey("wallets.id", ondelete="RESTRICT"), nullable=False),
        sa.Column("alias_name", sa.String(length=255), nullable=False),
        sa.Column("approved_by_user_id", sa.Integer(), sa.ForeignKey("users.id", ondelete="SET NULL"), nullable=True),
        sa.Column("is_active", sa.Boolean(), nullable=False, server_default=sa.text("true")),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
    )
    op.create_index("ix_whitelisted_accounts_company_id", "whitelisted_accounts", ["company_id"])
    op.create_index("ix_whitelisted_accounts_dealer_id", "whitelisted_accounts", ["dealer_id"])

    op.create_table(
        "ledger_entries",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("company_id", sa.Integer(), sa.ForeignKey("companies.id", ondelete="RESTRICT"), nullable=False),
        sa.Column("wallet_id", sa.Integer(), sa.ForeignKey("wallets.id", ondelete="RESTRICT"), nullable=False),
        sa.Column("transfer_id", sa.Integer(), sa.ForeignKey("transfers.id", ondelete="RESTRICT"), nullable=True),
        sa.Column("direction", ledger_direction, nullable=False),
        sa.Column("amount", sa.Numeric(18, 2), nullable=False),
        sa.Column("balance_before", sa.Numeric(18, 2), nullable=False),
        sa.Column("balance_after", sa.Numeric(18, 2), nullable=False),
        sa.Column("reference_reversal_id", sa.Integer(), sa.ForeignKey("transfers.id", ondelete="SET NULL"), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
    )
    op.create_index("ix_ledger_entries_company_id", "ledger_entries", ["company_id"])
    op.create_index("ix_ledger_entries_wallet_id", "ledger_entries", ["wallet_id"])
    op.create_index("ix_ledger_entries_transfer_id", "ledger_entries", ["transfer_id"])
    op.create_index("idx_ledger_wallet", "ledger_entries", ["company_id", "wallet_id", "created_at"])

    op.create_table(
        "risk_rules",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("company_id", sa.Integer(), sa.ForeignKey("companies.id", ondelete="RESTRICT"), nullable=False),
        sa.Column("dealer_id", sa.Integer(), sa.ForeignKey("dealers.id", ondelete="CASCADE"), nullable=True),
        sa.Column("max_single_amount", sa.Numeric(18, 2), nullable=False, server_default="100000.00"),
        sa.Column("max_daily_amount", sa.Numeric(18, 2), nullable=False, server_default="250000.00"),
        sa.Column("maker_checker_threshold", sa.Numeric(18, 2), nullable=False, server_default="50000.00"),
        sa.Column("velocity_window_minutes", sa.Integer(), nullable=False, server_default="10"),
        sa.Column("velocity_max_tx_count", sa.Integer(), nullable=False, server_default="5"),
        sa.Column("auto_freeze_violation_limit", sa.Integer(), nullable=False, server_default="3"),
        sa.Column("updated_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
    )
    op.create_index("ix_risk_rules_company_id", "risk_rules", ["company_id"])
    op.create_index("ix_risk_rules_dealer_id", "risk_rules", ["dealer_id"])

    op.create_table(
        "audit_logs",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("company_id", sa.Integer(), sa.ForeignKey("companies.id", ondelete="SET NULL"), nullable=True),
        sa.Column("actor_user_id", sa.Integer(), sa.ForeignKey("users.id", ondelete="SET NULL"), nullable=True),
        sa.Column("action_type", sa.String(length=128), nullable=False),
        sa.Column("entity_type", sa.String(length=128), nullable=True),
        sa.Column("entity_id", sa.String(length=128), nullable=True),
        sa.Column("ip_address", sa.String(length=64), nullable=True),
        sa.Column("payload_json", sa.JSON(), nullable=True),
        sa.Column("prev_hash", sa.String(length=64), nullable=True),
        sa.Column("record_hash", sa.String(length=64), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.text("now()"), nullable=False),
    )
    op.create_index("ix_audit_logs_company_id", "audit_logs", ["company_id"])
    op.create_index("ix_audit_logs_actor_user_id", "audit_logs", ["actor_user_id"])
    op.create_index("ix_audit_logs_action_type", "audit_logs", ["action_type"])
    op.create_index("idx_audit_company_date", "audit_logs", ["company_id", "created_at"])

    # Append-only guard for ledger_entries and audit_logs
    op.execute(
        """
        CREATE OR REPLACE FUNCTION prevent_mutation() RETURNS trigger AS $$
        BEGIN
            RAISE EXCEPTION 'Immutable table: % does not allow %', TG_TABLE_NAME, TG_OP;
        END;
        $$ LANGUAGE plpgsql;
        """
    )
    op.execute(
        "CREATE TRIGGER trg_ledger_entries_immutable BEFORE UPDATE OR DELETE ON ledger_entries FOR EACH ROW EXECUTE FUNCTION prevent_mutation();"
    )
    op.execute(
        "CREATE TRIGGER trg_audit_logs_immutable BEFORE UPDATE OR DELETE ON audit_logs FOR EACH ROW EXECUTE FUNCTION prevent_mutation();"
    )


def downgrade() -> None:
    op.execute("DROP TRIGGER IF EXISTS trg_audit_logs_immutable ON audit_logs;")
    op.execute("DROP TRIGGER IF EXISTS trg_ledger_entries_immutable ON ledger_entries;")
    op.execute("DROP FUNCTION IF EXISTS prevent_mutation();")
    op.drop_table("audit_logs")
    op.drop_table("risk_rules")
    op.drop_table("ledger_entries")
    op.drop_table("whitelisted_accounts")
    op.drop_table("transfers")
    op.drop_table("wallets")
    op.drop_table("users")
    op.drop_table("dealers")
    op.drop_table("companies")
    op.execute("DROP TYPE IF EXISTS ledger_direction")
    op.execute("DROP TYPE IF EXISTS transfer_status")
    op.execute("DROP TYPE IF EXISTS transfer_type")
    op.execute("DROP TYPE IF EXISTS wallet_status")
    op.execute("DROP TYPE IF EXISTS user_role")
    op.execute("DROP TYPE IF EXISTS dealer_status")
    op.execute("DROP TYPE IF EXISTS company_status")

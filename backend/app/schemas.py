from datetime import datetime
from decimal import Decimal
from uuid import UUID

from pydantic import BaseModel, ConfigDict, EmailStr, Field

from .models.enums import DealerStatus, TransferStatus, TransferType, UserRole, WalletStatus


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"


class VerifyCompanyRequest(BaseModel):
    company_code: str = Field(min_length=1)
    company_passcode: str = Field(min_length=1)


class VerifyCompanyResponse(BaseModel):
    verified: bool = True
    company_code: str
    company_name: str


class LoginRequest(BaseModel):
    company_code: str = Field(min_length=1)
    company_passcode: str | None = Field(default=None)
    email: EmailStr
    password: str = Field(min_length=1)


class ForgotPasswordRequest(BaseModel):
    company_code: str = Field(min_length=1)
    email: EmailStr


class ResetPasswordRequest(BaseModel):
    token: str = Field(min_length=1)
    new_password: str = Field(min_length=8)


class TwoFARequest(BaseModel):
    company_code: str = Field(min_length=1)
    email: EmailStr


class TwoFAVerifyRequest(BaseModel):
    company_code: str = Field(min_length=1)
    email: EmailStr
    code: str = Field(min_length=4, max_length=8)


class UserOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    company_id: int
    dealer_id: int | None
    email: EmailStr
    role: UserRole


class DealerCreate(BaseModel):
    dealer_code: str = Field(min_length=1, max_length=64)
    name: str = Field(min_length=1, max_length=255)
    region: str | None = None


class DealerOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    company_id: int
    dealer_code: str
    name: str
    region: str | None
    city: str | None = None
    latitude: float | None = None
    longitude: float | None = None
    is_headquarters: bool = False
    status: DealerStatus
    created_at: datetime


class DealerStatusUpdate(BaseModel):
    status: DealerStatus


class WalletOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    company_id: int
    dealer_id: int | None
    balance: Decimal
    reserved_balance: Decimal
    currency: str
    status: WalletStatus
    updated_at: datetime


class DealerWithWalletOut(DealerOut):
    wallet: WalletOut | None = None


class WhitelistCreate(BaseModel):
    target_wallet_id: int
    alias_name: str = Field(min_length=1, max_length=255)


class WhitelistOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    company_id: int
    dealer_id: int
    target_wallet_id: int
    alias_name: str
    is_active: bool
    created_at: datetime


class TopupRequest(BaseModel):
    amount: Decimal = Field(gt=0)
    description: str | None = None


class BatchTopupItem(BaseModel):
    dealer_id: int
    amount: Decimal = Field(gt=0)


class BatchTopupRequest(BaseModel):
    items: list[BatchTopupItem] = Field(min_length=1)


class TransferCreate(BaseModel):
    receiver_wallet_id: int
    amount: Decimal = Field(gt=0)
    description: str | None = None


class TransferOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    company_id: int
    idempotency_key: UUID
    type: TransferType
    sender_wallet_id: int | None
    receiver_wallet_id: int | None
    amount: Decimal
    status: TransferStatus
    rejection_reason: str | None
    initiated_by: int | None
    approved_by: int | None
    created_at: datetime


class TransferDecision(BaseModel):
    note: str | None = None


class RiskRuleOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    company_id: int
    dealer_id: int | None
    max_single_amount: Decimal
    max_daily_amount: Decimal
    maker_checker_threshold: Decimal
    velocity_window_minutes: int
    velocity_max_tx_count: int
    auto_freeze_violation_limit: int
    updated_at: datetime


class RiskRuleUpdate(BaseModel):
    dealer_id: int | None = None
    max_single_amount: Decimal = Field(gt=0)
    max_daily_amount: Decimal = Field(gt=0)
    maker_checker_threshold: Decimal = Field(gt=0)
    velocity_window_minutes: int = Field(gt=0)
    velocity_max_tx_count: int = Field(gt=0)
    auto_freeze_violation_limit: int = Field(gt=0)


class AuditLogOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    company_id: int | None
    actor_user_id: int | None
    action_type: str
    entity_type: str | None
    entity_id: str | None
    ip_address: str | None
    payload_json: dict | None
    prev_hash: str | None
    record_hash: str | None
    created_at: datetime


class ReconcileResult(BaseModel):
    wallet_id: int
    dealer_id: int | None
    balance: Decimal
    reserved_balance: Decimal
    ledger_total: Decimal
    delta: Decimal
    status: str

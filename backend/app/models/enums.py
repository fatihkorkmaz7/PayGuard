import enum


class CompanyStatus(str, enum.Enum):
    ACTIVE = "ACTIVE"
    SUSPENDED = "SUSPENDED"


class DealerStatus(str, enum.Enum):
    ACTIVE = "ACTIVE"
    FROZEN = "FROZEN"


class UserRole(str, enum.Enum):
    SUPER_ADMIN = "SUPER_ADMIN"
    HQ_ADMIN = "HQ_ADMIN"
    RISK_ADMIN = "RISK_ADMIN"
    AUDITOR = "AUDITOR"
    DEALER_MANAGER = "DEALER_MANAGER"
    DEALER_OPERATOR = "DEALER_OPERATOR"


class WalletStatus(str, enum.Enum):
    ACTIVE = "ACTIVE"
    FROZEN = "FROZEN"


class TransferType(str, enum.Enum):
    TOPUP = "TOPUP"
    B2B_TRANSFER = "B2B_TRANSFER"
    BATCH_TOPUP = "BATCH_TOPUP"
    REVERSAL = "REVERSAL"


class TransferStatus(str, enum.Enum):
    SUCCESS = "SUCCESS"
    PENDING_APPROVAL = "PENDING_APPROVAL"
    RISK_REJECTED = "RISK_REJECTED"
    REJECTED = "REJECTED"
    FAILED = "FAILED"


class LedgerDirection(str, enum.Enum):
    CREDIT = "CREDIT"
    DEBIT = "DEBIT"

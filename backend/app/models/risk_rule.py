from datetime import datetime
from decimal import Decimal

from sqlalchemy import DateTime, ForeignKey, Integer, Numeric, func
from sqlalchemy.orm import Mapped, mapped_column

from ..database import Base


class RiskRule(Base):
    __tablename__ = "risk_rules"

    id: Mapped[int] = mapped_column(primary_key=True, autoincrement=True)
    company_id: Mapped[int] = mapped_column(ForeignKey("companies.id", ondelete="RESTRICT"), nullable=False, index=True)
    dealer_id: Mapped[int | None] = mapped_column(ForeignKey("dealers.id", ondelete="CASCADE"), nullable=True, index=True)
    max_single_amount: Mapped[Decimal] = mapped_column(Numeric(18, 2), nullable=False, default=Decimal("100000.00"))
    max_daily_amount: Mapped[Decimal] = mapped_column(Numeric(18, 2), nullable=False, default=Decimal("250000.00"))
    maker_checker_threshold: Mapped[Decimal] = mapped_column(Numeric(18, 2), nullable=False, default=Decimal("50000.00"))
    velocity_window_minutes: Mapped[int] = mapped_column(Integer, nullable=False, default=10)
    velocity_max_tx_count: Mapped[int] = mapped_column(Integer, nullable=False, default=5)
    auto_freeze_violation_limit: Mapped[int] = mapped_column(Integer, nullable=False, default=3)
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), onupdate=func.now(), nullable=False
    )

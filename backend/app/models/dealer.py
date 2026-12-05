from datetime import datetime

from sqlalchemy import Boolean, DateTime, Enum, Float, ForeignKey, String, UniqueConstraint, func
from sqlalchemy.orm import Mapped, mapped_column, relationship

from ..database import Base
from .enums import DealerStatus


class Dealer(Base):
    __tablename__ = "dealers"
    __table_args__ = (UniqueConstraint("company_id", "dealer_code", name="uq_dealers_company_dealer_code"),)

    id: Mapped[int] = mapped_column(primary_key=True, autoincrement=True)
    company_id: Mapped[int] = mapped_column(ForeignKey("companies.id", ondelete="RESTRICT"), nullable=False, index=True)
    dealer_code: Mapped[str] = mapped_column(String(64), nullable=False)
    name: Mapped[str] = mapped_column(String(255), nullable=False)
    region: Mapped[str | None] = mapped_column(String(128), nullable=True)
    city: Mapped[str | None] = mapped_column(String(64), nullable=True)
    latitude: Mapped[float | None] = mapped_column(Float, nullable=True)
    longitude: Mapped[float | None] = mapped_column(Float, nullable=True)
    is_headquarters: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
    status: Mapped[DealerStatus] = mapped_column(
        Enum(DealerStatus, name="dealer_status"), nullable=False, default=DealerStatus.ACTIVE
    )
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now(), nullable=False)

    company = relationship("Company", back_populates="dealers")
    wallet = relationship("Wallet", back_populates="dealer", uselist=False)
    users = relationship("User", back_populates="dealer")

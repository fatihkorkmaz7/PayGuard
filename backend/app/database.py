from collections.abc import AsyncGenerator

from fastapi import HTTPException
from sqlalchemy.ext.asyncio import AsyncSession, async_sessionmaker, create_async_engine
from sqlalchemy.orm import DeclarativeBase

from .config import settings


_is_postgres = settings.database_url.startswith("postgresql")
_connect_args = (
    {"ssl": "require", "statement_cache_size": 0}
    if _is_postgres and "supabase.com" in settings.database_url
    else {}
)

engine = create_async_engine(
    settings.database_url,
    echo=settings.debug,
    pool_pre_ping=True,
    connect_args=_connect_args,
)
AsyncSessionLocal = async_sessionmaker(engine, expire_on_commit=False, class_=AsyncSession)


class Base(DeclarativeBase):
    pass


async def get_db() -> AsyncGenerator[AsyncSession, None]:
    async with AsyncSessionLocal() as session:
        try:
            yield session
            await session.commit()
        except HTTPException:
            # Persist intentional business outcomes (e.g. risk-rejected transfers) before surfacing error.
            await session.commit()
            raise
        except Exception:
            await session.rollback()
            raise

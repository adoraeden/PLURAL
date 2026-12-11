"""Database engine, session factory, and FastAPI dependency."""

from __future__ import annotations

from collections.abc import Generator

from sqlalchemy import create_engine
from sqlalchemy.orm import DeclarativeBase, Session, sessionmaker

from .config import settings

def normalise_database_url(url: str) -> str:
    """Point plain Postgres URLs at the installed psycopg 3 driver.

    Supabase and Render hand out ``postgresql://`` URLs. SQLAlchemy would look
    for psycopg2 for that scheme; PLURAL installs psycopg 3, so make the driver
    explicit. SQLite and already-qualified URLs are left untouched.
    """
    if url.startswith("postgresql://"):
        return "postgresql+psycopg://" + url.removeprefix("postgresql://")
    if url.startswith("postgres://"):
        return "postgresql+psycopg://" + url.removeprefix("postgres://")
    return url


_database_url = normalise_database_url(settings.database_url)
_is_sqlite = _database_url.startswith("sqlite")

engine = create_engine(
    _database_url,
    connect_args={"check_same_thread": False} if _is_sqlite else {},
    pool_pre_ping=True,
)

SessionLocal = sessionmaker(bind=engine, autoflush=False, expire_on_commit=False)


class Base(DeclarativeBase):
    """Declarative base for all ORM models."""


def get_db() -> Generator[Session, None, None]:
    """Yield a database session for a request."""
    with SessionLocal() as session:
        yield session


def init_db() -> None:
    """Create tables that do not exist yet.

    The hackathon uses ``create_all`` instead of migrations. SQLite is used
    locally and Postgres (Supabase) in production; the models avoid
    dialect-specific features.
    """
    from . import models  # noqa: F401  (register metadata)

    Base.metadata.create_all(bind=engine)

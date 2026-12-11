"""Database URL handling for local SQLite and hosted Postgres."""

from __future__ import annotations

from app.db import normalise_database_url


def test_plain_postgres_urls_use_psycopg() -> None:
    assert (
        normalise_database_url("postgresql://user:pass@host/db")
        == "postgresql+psycopg://user:pass@host/db"
    )
    assert (
        normalise_database_url("postgres://user:pass@host/db")
        == "postgresql+psycopg://user:pass@host/db"
    )


def test_qualified_and_sqlite_urls_are_unchanged() -> None:
    for url in (
        "postgresql+psycopg://user:pass@host/db",
        "sqlite:///./plural.db",
        "sqlite://",
    ):
        assert normalise_database_url(url) == url


def test_query_parameters_survive() -> None:
    assert (
        normalise_database_url("postgresql://host/db?sslmode=require")
        == "postgresql+psycopg://host/db?sslmode=require"
    )

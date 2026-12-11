"""PLURAL API application entry point."""

from __future__ import annotations

from contextlib import asynccontextmanager
from collections.abc import AsyncIterator

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from . import __version__
from .config import settings
from .db import SessionLocal, init_db
from .routers import adaptive, attempts, health, learners, learning
from .services.seed import seed_content


@asynccontextmanager
async def lifespan(_app: FastAPI) -> AsyncIterator[None]:
    """Prepare the database and seed the curriculum on startup."""
    init_db()
    with SessionLocal() as db:
        seed_content(db)
    yield


app = FastAPI(
    title="PLURAL API",
    description="Disability-centred adaptive STEM learning platform.",
    version=__version__,
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.allowed_origins,
    allow_credentials=False,
    allow_methods=["GET", "POST", "PATCH"],
    allow_headers=["Content-Type"],
)

app.include_router(health.router)
app.include_router(learners.router)
app.include_router(learning.router)
app.include_router(attempts.router)
app.include_router(adaptive.router)

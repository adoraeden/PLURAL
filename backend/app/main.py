"""PLURAL API application entry point."""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from . import __version__

app = FastAPI(
    title="PLURAL API",
    description="Disability-centred adaptive STEM learning platform.",
    version=__version__,
)

# Local development origins. Production origins are added through ALLOWED_ORIGINS.
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=False,
    allow_methods=["GET", "POST", "PATCH"],
    allow_headers=["Content-Type"],
)


@app.get("/api/health")
def health() -> dict[str, str]:
    """Report that the API process is running."""
    return {"status": "ok", "version": __version__}

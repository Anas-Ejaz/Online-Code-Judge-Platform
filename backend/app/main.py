from collections.abc import AsyncIterator
from contextlib import asynccontextmanager

from fastapi import FastAPI

from app.config import get_settings
from app.routers.auth import router as auth_router
from app.routers.ping import router as ping_router


@asynccontextmanager
async def lifespan(_app: FastAPI) -> AsyncIterator[None]:
    """Validate required startup configuration before serving requests."""
    settings = get_settings()
    settings.validate_production_settings()
    yield


app = FastAPI(title="Online Code Judge API", lifespan=lifespan)
app.include_router(auth_router)
app.include_router(ping_router)


@app.get("/health")
def health_check() -> dict[str, str]:
    """Return service health status."""
    return {"status": "ok"}

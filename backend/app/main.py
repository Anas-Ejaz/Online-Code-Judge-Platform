from fastapi import FastAPI

app = FastAPI(title="Online Code Judge API")


@app.get("/health")
def health_check() -> dict[str, str]:
    """Return service health status."""
    return {"status": "ok"}

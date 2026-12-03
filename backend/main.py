from fastapi import FastAPI

from backend.core.config import settings


app = FastAPI(
    title=settings.app_name,
    version=settings.app_version,
    debug=settings.debug,
)


@app.get("/")
def root():
    return {"message": "Project Management Dashboard API"}

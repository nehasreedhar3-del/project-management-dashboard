from fastapi import FastAPI

from backend.api.projects import router as projects_router
from backend.core.config import settings


app = FastAPI(
    title=settings.app_name,
    version=settings.app_version,
    debug=settings.debug,
)

app.include_router(projects_router)


@app.get("/")
def root():
    return {"message": "Project Management Dashboard API"}

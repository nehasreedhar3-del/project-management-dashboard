from pathlib import Path

from fastapi import FastAPI
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles

from backend.api.projects import router as projects_router
from backend.api.tasks import router as tasks_router
from backend.api.analytics import router as analytics_router
from backend.core.config import settings


BASE_DIR = Path(__file__).resolve().parent.parent
FRONTEND_DIR = BASE_DIR / "frontend"

app = FastAPI(
    title=settings.app_name,
    version=settings.app_version,
    debug=settings.debug,
)

# Serve frontend files
app.mount(
    "/css",
    StaticFiles(directory=FRONTEND_DIR / "css"),
    name="css",
)

app.mount(
    "/js",
    StaticFiles(directory=FRONTEND_DIR / "js"),
    name="js",
)

# Register API routes
app.include_router(projects_router)
app.include_router(tasks_router)
app.include_router(analytics_router)


# Serve dashboard homepage
@app.get("/")
def dashboard():
    return FileResponse(FRONTEND_DIR / "index.html")

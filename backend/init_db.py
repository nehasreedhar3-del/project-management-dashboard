from backend.db import Base, engine
from backend.models.project import Project
from backend.models.task import Task


Base.metadata.create_all(bind=engine)

print("Database initialized successfully.")

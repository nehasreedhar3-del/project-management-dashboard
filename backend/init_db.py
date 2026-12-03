from backend.db import Base, engine
from backend.models.project import Project


Base.metadata.create_all(bind=engine)

print("Database initialized successfully.")

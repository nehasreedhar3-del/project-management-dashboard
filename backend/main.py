from fastapi import FastAPI

app = FastAPI(title="Project Management Dashboard")


@app.get("/")
def root():
    return {"message": "Project Management Dashboard API"}

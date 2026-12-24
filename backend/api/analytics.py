from datetime import date

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from backend.db import SessionLocal
from backend.models.task import Task


router = APIRouter(prefix="/analytics", tags=["Analytics"])


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


@router.get("/dashboard")
def get_dashboard_analytics(db: Session = Depends(get_db)):

    tasks = db.query(Task).all()

    total_tasks = len(tasks)

    completed_tasks = sum(
        task.status == "completed" for task in tasks
    )

    pending_tasks = sum(
        task.status != "completed" for task in tasks
    )

    overdue_tasks = sum(
        task.status != "completed"
        and task.due_date is not None
        and task.due_date < date.today()
        for task in tasks
    )

    completion_rate = (
        round((completed_tasks / total_tasks) * 100)
        if total_tasks > 0
        else 0
    )

    return {
        "total_tasks": total_tasks,
        "pending_tasks": pending_tasks,
        "overdue_tasks": overdue_tasks,
        "completion_rate": completion_rate
    }

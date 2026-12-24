# ProjectFlow

A full-stack project management dashboard built with **FastAPI, SQLite, HTML, CSS and JavaScript**.

ProjectFlow provides a centralised interface for organising projects, managing tasks, tracking deadlines and monitoring progress through dashboard analytics.

## Features

### Project Management
- Create, view, update and delete projects.
- Track project status.
- Search projects by name.
- Filter projects by status.

### Task Management
- Create, edit and delete tasks.
- Associate tasks with projects.
- Set task priorities: Low, Medium and High.
- Track task status: To Do, In Progress and Completed.
- Assign due dates.
- Sort tasks by title, due date and priority.
- Filter tasks by status and priority.

### Dashboard Analytics
- Total task count.
- Pending task count.
- Overdue task count.
- Task completion rate.
- Project statistics and progress tracking.

## Tech Stack

| Component | Technology |
|---|---|
| Backend | Python, FastAPI |
| Database | SQLite |
| ORM | SQLAlchemy |
| Configuration | Pydantic Settings |
| Frontend | HTML5, CSS3, JavaScript |
| Server | Uvicorn |

## Project Structure

```text
project-management-dashboard/
│
├── backend/
│   ├── api/
│   │   ├── analytics.py
│   │   ├── projects.py
│   │   └── tasks.py
│   │
│   ├── core/
│   │   └── config.py
│   │
│   ├── models/
│   │   ├── project.py
│   │   └── task.py
│   │
│   ├── db.py
│   ├── init_db.py
│   └── main.py
│
├── frontend/
│   ├── css/
│   │   └── style.css
│   │
│   ├── js/
│   │   └── app.js
│   │
│   └── index.html
│
├── .gitignore
├── requirements.txt
└── README.md
```

## Installation and Setup

### 1. Clone the repository

```bash
git clone https://github.com/nehasreedhar3-del/project-management-dashboard.git
```

### 2. Navigate to the project directory

```bash
cd project-management-dashboard
```

### 3. Create a virtual environment

```bash
python3 -m venv .venv
```

### 4. Activate the virtual environment

Linux / macOS:

```bash
source .venv/bin/activate
```

Windows:

```bash
.venv\Scripts\activate
```

### 5. Install dependencies

```bash
pip install -r requirements.txt
```

### 6. Initialise the database

```bash
python -m backend.init_db
```

### 7. Start the application

```bash
uvicorn backend.main:app --reload
```

### 8. Open the dashboard

Visit:

```text
http://127.0.0.1:8000/
```

## API Documentation

ProjectFlow provides REST API endpoints through FastAPI.

Interactive API documentation is available at:

```text
http://127.0.0.1:8000/docs
```

### Main API Routes

| Endpoint | Description |
|---|---|
| `/projects` | Project management |
| `/tasks` | Task management |
| `/analytics/dashboard` | Dashboard analytics |

## Database

ProjectFlow uses SQLite with SQLAlchemy ORM for database operations.

The database stores project and task information, including their relationships, statuses, priorities and due dates.

## Future Improvements

- Professional dashboard UI redesign.
- Enhanced data visualisation and charts.
- Improved error handling and user feedback.
- Automated backend testing.
- Additional dashboard insights.

## Author

**Neha S**

Robotics and Automation Engineering

GitHub: [@nehasreedhar3-del](https://github.com/nehasreedhar3-del)

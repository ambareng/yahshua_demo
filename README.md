# Task Manager Web App

A full-stack Task Manager built for the Software Development Operational Test.

- **Backend:** Django + Django REST Framework (`viewsets.ViewSet`), SQLite
- **Frontend:** React.js (Hooks) with Vite, native `fetch` for API calls

```
/backend/    -> Django project (config + tasks app)
/frontend/   -> React (Vite) project
README.md
```

## Features

- View a list of tasks
- Create a new task (title required, description optional)
- Edit an existing task (title & description)
- Mark a task as completed (toggle)
- Delete a task
- Loading states and dismissible error messages in the UI

## Setup Instructions

### Prerequisites

- Python 3.10+
- Node.js 20+

### 1. Backend (Django)

```bash
cd backend
python3 -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate
pip install -r requirements.txt
python manage.py migrate
python manage.py runserver 8000
```

The API is now available at `http://localhost:8000/tasks/`.

### 2. Frontend (React + Vite)

In a separate terminal:

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173` in your browser.

## API Endpoint Summary

| Method | Endpoint       | Description                                        |
| ------ | -------------- | -------------------------------------------------- |
| GET    | `/tasks/`      | List all tasks (newest first)                       |
| POST   | `/tasks/`      | Create a new task (`title`, optional `description`) |
| GET    | `/tasks/{id}/` | Retrieve a task by ID                               |
| PUT    | `/tasks/{id}/` | Update a task's `title` and `description`           |
| PATCH  | `/tasks/{id}/` | Toggle the task's `completed` status only           |
| DELETE | `/tasks/{id}/` | Delete a task                                       |

### Task Model

| Field         | Type          | Notes                     |
| ------------- | ------------- | ------------------------- |
| `id`          | AutoField     | Primary key               |
| `title`       | CharField     | Required, max 255 chars   |
| `description` | TextField     | Optional (blank allowed)  |
| `completed`   | BooleanField  | Defaults to `false`       |
| `created_at`  | DateTimeField | Set automatically         |

### Example requests

```bash
# Create
curl -X POST http://localhost:8000/tasks/ \
  -H 'Content-Type: application/json' \
  -d '{"title": "Buy groceries", "description": "Milk, eggs"}'

# Toggle completed
curl -X PATCH http://localhost:8000/tasks/1/

# Update title/description
curl -X PUT http://localhost:8000/tasks/1/ \
  -H 'Content-Type: application/json' \
  -d '{"title": "New title", "description": "New description"}'
```

## Notes & Assumptions

- The API is implemented with a plain `viewsets.ViewSet` (not `ModelViewSet`), per the assessment requirements; each action (`list`, `create`, `retrieve`, `update`, `partial_update`, `destroy`) is written explicitly.
- **PATCH semantics:** per the spec, `PATCH /tasks/{id}/` only toggles the `completed` flag. It takes no request body and ignores any other fields sent.
- **PUT semantics:** only `title` and `description` are updated; `completed` cannot be changed via PUT.
- `django-cors-headers` is configured to allow requests from the Vite dev server (`http://localhost:5173`).
- Tasks are ordered newest-first in list responses.
- SQLite (`db.sqlite3`) is used as the database and is excluded from version control; run `python manage.py migrate` to create it locally.
- No authentication is implemented, as it was not part of the requirements.

# Mergington High School Activities API

A super simple FastAPI application that allows students to view and sign up for extracurricular activities.

## Features

- View all available extracurricular activities and their signed-up participants
- Sign up for activities or unregister a participant using the delete icon; activity cards update without a page refresh

## Getting Started

1. Install the dependencies:

   ```
   pip install fastapi uvicorn
   ```

2. Run the application:

   ```
   python app.py
   ```

3. Open your browser and go to:
   - API documentation: http://localhost:8000/docs
   - Alternative documentation: http://localhost:8000/redoc

## Running Backend Tests

From the project root, install the dependencies and run pytest:

```sh
python -m pip install -r requirements.txt
python -m pytest -q
```

The tests in `tests/` use FastAPI's `TestClient` and a fresh in-memory roster for
each case. No running server or browser is required.

## API Endpoints

| Method | Endpoint                                                          | Description                                                         |
| ------ | ----------------------------------------------------------------- | ------------------------------------------------------------------- |
| GET    | `/activities`                                                     | Get all activities with their details and current participant count |
| POST   | `/activities/{activity_name}/signup?email=student@mergington.edu` | Sign up and return the updated list and spots left                   |
| DELETE | `/activities/{activity_name}/signup?email=student@mergington.edu` | Unregister a participant and return the updated list and spots left  |

## Data Model

The application uses a simple data model with meaningful identifiers:

1. **Activities** - Uses activity name as identifier:

   - Description
   - Schedule
   - Maximum number of participants allowed
   - List of student emails who are signed up

2. **Students** - Uses email as identifier:
   - Name
   - Grade level

All data is stored in memory, which means data will be reset when the server restarts.

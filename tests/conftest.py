import pytest
from fastapi.testclient import TestClient

from src import app as activities_api


@pytest.fixture
def activities(monkeypatch):
    data = {
        "Chess Club": {
            "description": "Practice chess",
            "schedule": "Fridays, 3:30 PM",
            "max_participants": 2,
            "participants": ["member@example.com"],
        },
    }
    monkeypatch.setattr(activities_api, "activities", data)
    return data


@pytest.fixture
def client(activities):
    with TestClient(activities_api.app) as test_client:
        yield test_client

import pytest


def test_get_activities_returns_activity_details(client):
    response = client.get("/activities")

    assert response.status_code == 200
    assert response.json() == {
        "Chess Club": {
            "description": "Practice chess",
            "schedule": "Fridays, 3:30 PM",
            "max_participants": 2,
            "participants": ["member@example.com"],
        },
    }


def test_signup_normalizes_email_and_fills_last_spot(client, activities):
    email = "  New.Member@Example.COM  "
    expected_participants = ["member@example.com", "new.member@example.com"]

    response = client.post("/activities/Chess%20Club/signup", params={"email": email})

    assert response.status_code == 200
    assert response.json() == {
        "message": "Signed up new.member@example.com for Chess Club",
        "participants": expected_participants,
        "spots_left": 0,
    }
    assert activities["Chess Club"]["participants"] == expected_participants


def test_signup_rejects_duplicate_after_normalizing_email(client, activities):
    email = "  MEMBER@Example.COM  "
    original_participants = activities["Chess Club"]["participants"].copy()

    response = client.post("/activities/Chess%20Club/signup", params={"email": email})

    assert response.status_code == 400
    assert response.json() == {"detail": "Student already signed up for this activity"}
    assert activities["Chess Club"]["participants"] == original_participants


def test_signup_rejects_full_activity(client, activities):
    activity = activities["Chess Club"]
    activity["participants"].append("second.member@example.com")
    original_participants = activity["participants"].copy()

    response = client.post(
        "/activities/Chess%20Club/signup", params={"email": "new.member@example.com"}
    )

    assert response.status_code == 400
    assert response.json() == {"detail": "Activity is full"}
    assert activity["participants"] == original_participants


def test_unregister_normalizes_email_and_restores_a_spot(client, activities):
    email = "  MEMBER@Example.COM  "
    activities["Chess Club"]["participants"].append("other.member@example.com")
    expected_participants = ["other.member@example.com"]

    response = client.delete("/activities/Chess%20Club/signup", params={"email": email})

    assert response.status_code == 200
    assert response.json() == {"participants": expected_participants, "spots_left": 1}
    assert activities["Chess Club"]["participants"] == expected_participants


@pytest.mark.parametrize("method", ["POST", "DELETE"])
def test_registration_rejects_unknown_activity(client, activities, method):
    original_participants = activities["Chess Club"]["participants"].copy()

    response = client.request(
        method, "/activities/Unknown/signup", params={"email": "member@example.com"}
    )

    assert response.status_code == 404
    assert response.json() == {"detail": "Activity not found"}
    assert set(activities) == {"Chess Club"}
    assert activities["Chess Club"]["participants"] == original_participants


def test_unregister_rejects_unregistered_email(client, activities):
    original_participants = activities["Chess Club"]["participants"].copy()

    response = client.delete(
        "/activities/Chess%20Club/signup", params={"email": "not.signed.up@example.com"}
    )

    assert response.status_code == 404
    assert response.json() == {"detail": "Student is not signed up for this activity"}
    assert activities["Chess Club"]["participants"] == original_participants

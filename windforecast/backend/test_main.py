import httpx
import pytest
from fastapi.testclient import TestClient

from main import app, get_client

DAY = {"start": "2024-01-15T08:00:00Z", "end": "2024-01-15T10:00:00Z"}


@pytest.fixture
def api():
    """A test client whose BMRS service is a stand-in. Set `api.rows` or `api.status`."""
    client = TestClient(app)
    client.rows, client.status, client.sent = [], 200, []

    def answer(request):
        client.sent.append(request.url)
        return httpx.Response(client.status, json=client.rows)

    async def fake_client():
        async with httpx.AsyncClient(transport=httpx.MockTransport(answer)) as fake:
            yield fake

    app.dependency_overrides[get_client] = fake_client
    yield client
    app.dependency_overrides.clear()


def test_actuals_are_filtered_sorted_and_without_gaps(api):
    api.rows = [
        {"startTime": "2024-01-15T09:00:00Z", "generation": 200},
        {"startTime": "2024-01-15T08:30:00Z", "generation": 100},
        {"startTime": "2024-01-15T09:30:00Z", "generation": None},
        {"startTime": "2024-01-15T12:00:00Z", "generation": 900},
    ]
    assert api.get("/api/actuals", params=DAY).json() == [
        {"startTime": "2024-01-15T08:30:00+00:00", "generation": 100},
        {"startTime": "2024-01-15T09:00:00+00:00", "generation": 200},
    ]
    assert api.sent[0].params["fuelType"] == "WIND"


def forecast(published, value, start="2024-01-15T09:00:00Z"):
    return {"startTime": start, "publishTime": published, "generation": value}


def test_newest_forecast_before_the_horizon_wins(api):
    api.rows = [forecast("2024-01-15T03:00:00Z", 1), forecast("2024-01-15T05:00:00Z", 2),
                forecast("2024-01-15T05:30:00Z", 3)]
    result = api.get("/api/forecasts", params=DAY | {"horizon_hours": 4}).json()
    assert [row["generation"] for row in result] == [2]
    assert [row["generation"] for row in api.get("/api/forecasts", params=DAY | {"horizon_hours": 0}).json()] == [3]
    assert api.get("/api/forecasts", params=DAY | {"horizon_hours": 7}).json() == []


def test_time_without_zone_counts_as_utc(api):
    api.rows = [{"startTime": "2024-01-15T09:00:00Z", "generation": 200}]
    naive = {"start": "2024-01-15T08:00:00", "end": "2024-01-15T10:00:00"}
    assert len(api.get("/api/actuals", params=naive).json()) == 1


@pytest.mark.parametrize("path", ["actuals", "forecasts"])
def test_a_failed_data_service_is_reported(api, path):
    api.status = 503
    answer = api.get(f"/api/{path}", params=DAY)
    assert answer.status_code == 502 and "try again" in answer.json()["detail"]


@pytest.mark.parametrize("change", [
    {"start": "nonsense"}, {"end": "2024-01-15T07:00:00Z"}, {"end": "2024-03-15T07:00:00Z"}, {"horizon_hours": 49}])
def test_wrong_input_is_refused(api, change):
    assert api.get("/api/forecasts", params=DAY | change).status_code == 422
    assert not api.sent

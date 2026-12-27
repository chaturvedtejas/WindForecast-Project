"""WindScope API: UK wind power, measured and forecast, from the public Elexon BMRS service."""
import logging
from datetime import datetime, timedelta, timezone
from typing import Annotated

import httpx
from fastapi import Depends, FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware

log = logging.getLogger("windscope")
BMRS = "https://data.elexon.co.uk/bmrs/api/v1/datasets"
MAX_RANGE = timedelta(days=32)

app = FastAPI(title="WindScope API")
# The data is public and read-only, so any website may use this API.
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_methods=["GET"])


def as_utc(text: str) -> datetime:
    """Read an ISO time. A time without a zone counts as UTC."""
    value = datetime.fromisoformat(text)
    return value.replace(tzinfo=timezone.utc) if value.tzinfo is None else value.astimezone(timezone.utc)


def time_range(start: datetime, end: datetime) -> tuple[datetime, datetime]:
    start, end = (as_utc(value.isoformat()) for value in (start, end))
    if start >= end:
        raise HTTPException(422, "The start must be before the end.")
    if end - start > MAX_RANGE:
        raise HTTPException(422, f"Choose at most {MAX_RANGE.days} days.")
    return start, end


async def get_client():
    async with httpx.AsyncClient(timeout=60) as client:
        yield client


Range = Annotated[tuple[datetime, datetime], Depends(time_range)]
Client = Annotated[httpx.AsyncClient, Depends(get_client)]


async def fetch(client: httpx.AsyncClient, dataset: str, params: dict) -> list[dict]:
    try:
        response = await client.get(f"{BMRS}/{dataset}/stream", params=params | {"format": "json"})
        response.raise_for_status()
        rows = response.json()
    except (httpx.HTTPError, ValueError) as error:
        log.error("BMRS %s failed: %s", dataset, error)
        raise HTTPException(502, "The Elexon data service did not answer. Please try again.") from error
    return [row for row in rows if row.get("generation") is not None]


@app.get("/api/actuals")
async def actuals(period: Range, client: Client):
    """Measured wind power, every half hour."""
    start, end = period
    rows = await fetch(client, "FUELHH", {
        # Settlement days follow UK time, so ask for one day more on both sides.
        "settlementDateFrom": f"{start - timedelta(days=1):%Y-%m-%d}",
        "settlementDateTo": f"{end + timedelta(days=1):%Y-%m-%d}",
        "fuelType": "WIND",
    })
    found = {as_utc(row["startTime"]): row["generation"] for row in rows}
    return [{"startTime": time.isoformat(), "generation": value}
            for time, value in sorted(found.items()) if start <= time <= end]


@app.get("/api/forecasts")
async def forecasts(period: Range, client: Client, horizon_hours: Annotated[float, Query(ge=0, le=48)] = 4):
    """For every hour, the newest forecast that was already published `horizon_hours` earlier."""
    start, end = period
    horizon = timedelta(hours=horizon_hours)
    rows = await fetch(client, "WINDFOR", {
        "publishDateTimeFrom": f"{start - horizon - timedelta(hours=48):%Y-%m-%dT%H:%M:%SZ}",
        "publishDateTimeTo": f"{end - horizon:%Y-%m-%dT%H:%M:%SZ}",
    })
    newest: dict[datetime, tuple[datetime, float]] = {}
    for row in rows:
        time, published = as_utc(row["startTime"]), as_utc(row["publishTime"])
        if start <= time <= end and time - published >= horizon:
            if time not in newest or published > newest[time][0]:
                newest[time] = (published, row["generation"])
    return [{"startTime": time.isoformat(), "generation": value, "publishTime": published.isoformat()}
            for time, (published, value) in sorted(newest.items())]


@app.get("/api/health")
async def health():
    return {"status": "ok"}

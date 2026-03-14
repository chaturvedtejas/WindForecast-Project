from fastapi import FastAPI, Query, HTTPException
from fastapi.middleware.cors import CORSMiddleware
import httpx
from datetime import datetime, timedelta, timezone
from typing import Optional
import asyncio

app = FastAPI(title="Wind Forecast Monitor API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

FUELHH_URL = "https://data.elexon.co.uk/bmrs/api/v1/datasets/FUELHH/stream"
WINDFOR_URL = "https://data.elexon.co.uk/bmrs/api/v1/datasets/WINDFOR/stream"

async def fetch_all_pages(client: httpx.AsyncClient, base_url: str, params: dict) -> list:
    """Fetch all data from a streaming endpoint."""
    try:
        resp = await client.get(base_url, params=params, timeout=60.0)
        resp.raise_for_status()
        return resp.json()
    except Exception as e:
        print(f"Error fetching {base_url}: {e}")
        return []


@app.get("/api/actuals")
async def get_actuals(
    start: str = Query(..., description="ISO datetime string"),
    end: str = Query(..., description="ISO datetime string"),
):
    """Fetch actual wind generation data from FUELHH."""
    try:
        start_dt = datetime.fromisoformat(start.replace("Z", "+00:00"))
        end_dt = datetime.fromisoformat(end.replace("Z", "+00:00"))
    except ValueError:
        raise HTTPException(status_code=400, detail="Invalid datetime format")

    params = {
        "settlementDateFrom": start_dt.strftime("%Y-%m-%d"),
        "settlementDateTo": end_dt.strftime("%Y-%m-%d"),
        "fuelType": "WIND",
        "format": "json",
    }

    async with httpx.AsyncClient() as client:
        raw = await fetch_all_pages(client, FUELHH_URL, params)

    results = []
    for item in raw:
        try:
            st = datetime.fromisoformat(item["startTime"].replace("Z", "+00:00"))
            if start_dt <= st <= end_dt:
                results.append({
                    "startTime": st.isoformat(),
                    "generation": item.get("generation"),
                })
        except Exception:
            continue

    results.sort(key=lambda x: x["startTime"])
    return results


@app.get("/api/forecasts")
async def get_forecasts(
    start: str = Query(..., description="ISO datetime string"),
    end: str = Query(..., description="ISO datetime string"),
    horizon_hours: float = Query(4.0, description="Forecast horizon in hours"),
):
    """Fetch wind generation forecasts from WINDFOR, filtered by horizon."""
    try:
        start_dt = datetime.fromisoformat(start.replace("Z", "+00:00"))
        end_dt = datetime.fromisoformat(end.replace("Z", "+00:00"))
    except ValueError:
        raise HTTPException(status_code=400, detail="Invalid datetime format")

    # Fetch a wider window to account for publishTime filtering
    fetch_start = start_dt - timedelta(hours=horizon_hours + 48)

    params = {
        "publishDateTimeFrom": fetch_start.strftime("%Y-%m-%dT%H:%M:%SZ"),
        "publishDateTimeTo": end_dt.strftime("%Y-%m-%dT%H:%M:%SZ"),
        "format": "json",
    }

    async with httpx.AsyncClient() as client:
        raw = await fetch_all_pages(client, WINDFOR_URL, params)

    # Group forecasts by startTime, keep latest that satisfies horizon constraint
    from collections import defaultdict
    grouped: dict = defaultdict(list)

    for item in raw:
        try:
            st = datetime.fromisoformat(item["startTime"].replace("Z", "+00:00"))
            pt = datetime.fromisoformat(item["publishTime"].replace("Z", "+00:00"))
            if not (start_dt <= st <= end_dt):
                continue
            # Only keep forecasts published at least horizon_hours before target
            if (st - pt).total_seconds() / 3600 >= horizon_hours:
                grouped[st.isoformat()].append({
                    "publishTime": pt.isoformat(),
                    "generation": item.get("generation"),
                })
        except Exception:
            continue

    results = []
    for start_time, forecasts in grouped.items():
        if not forecasts:
            continue
        # Pick the latest publishTime among qualifying forecasts
        latest = max(forecasts, key=lambda x: x["publishTime"])
        if latest["generation"] is not None:
            results.append({
                "startTime": start_time,
                "generation": latest["generation"],
                "publishTime": latest["publishTime"],
            })

    results.sort(key=lambda x: x["startTime"])
    return results


@app.get("/api/health")
async def health():
    return {"status": "ok"}

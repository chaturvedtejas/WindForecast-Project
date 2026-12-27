# WindScope – UK Wind Power Forecasts

Compares the forecast of UK wind power with what was really produced, using public data from Elexon BMRS.

![Dashboard](docs/dashboard.png)

*Picture made with sample data.*

> **AI Tooling Disclosure**: Claude (Anthropic) was used as a coding assistant to help scaffold components, debug API integration, and accelerate frontend development. All architecture decisions, data logic, and analytical thinking are the author's own.

## What it does

- Choose a time in January 2024 and how many hours ahead the forecast must have been made (0 to 48)
- Shows the real and the forecast power in one chart. All times are UTC
- Shows how wrong the forecast was: average error, bias, error in % and the 99% limit

For each hour it uses the newest forecast that was already published at the chosen number of hours before.

## Run it

You need Python 3.10+ and Node 20+.

```bash
cd windforecast/backend
pip install -r requirements.txt
uvicorn main:app --port 8000
```

```bash
cd windforecast/frontend
npm install
npm run dev        # http://localhost:3000
```

## API

| Address | Returns |
|---|---|
| `/api/actuals?start=...&end=...` | Real power every half hour |
| `/api/forecasts?start=...&end=...&horizon_hours=4` | Forecast for every hour |
| `/api/health` | Server check |

You can ask for at most 32 days. If Elexon does not answer, the API returns error 502 with a message.

## Put it online

- **Backend on Render:** use `windforecast/backend` as the root folder. `render.yaml` has the settings.
- **Frontend on Vercel:** use `windforecast/frontend` as the root folder and set `VITE_API_URL` to the address of your backend. (This was `REACT_APP_API_URL` before.)

## Tests

```bash
cd windforecast/backend && pip install -r requirements-dev.txt && pytest
```

```bash
cd windforecast/frontend && npm test
```

The backend tests use a stand-in for Elexon.

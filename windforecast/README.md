# WindScope — UK Wind Power Forecast Monitor

A full-stack application for monitoring UK national wind power forecasts against actual generation data, using the Elexon BMRS API.

> **AI Tooling Disclosure**: Claude (Anthropic) was used as a coding assistant to help scaffold components, debug API integration, and accelerate frontend development. All architecture decisions, data logic, and analytical thinking are the author's own.

---

## Directory Structure

```
windforecast/
├── backend/          # FastAPI Python backend
│   ├── main.py       # API routes (actuals + forecasts)
│   ├── requirements.txt
│   ├── Procfile      # Heroku start command
│   └── render.yaml   # Render.com deploy config
└── frontend/         # React frontend
    ├── public/
    │   └── index.html
    ├── src/
    │   ├── App.js
    │   ├── index.js / index.css
    │   ├── components/
    │   │   ├── Header.js
    │   │   ├── Controls.js       # Date pickers + horizon slider
    │   │   ├── ForecastChart.js  # Recharts dual-line chart
    │   │   └── StatsBar.js       # MAE / Bias / MAPE / P99
    │   ├── hooks/
    │   │   └── useWindData.js    # Data fetching + merging hook
    │   └── utils/
    │       └── api.js            # API client
    ├── package.json
    └── vercel.json   # Vercel deploy config
```

---

## Running Locally

### Prerequisites
- Python 3.10+
- Node.js 18+

### Backend

```bash
cd backend
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

API will be available at `http://localhost:8000`.  
Swagger docs: `http://localhost:8000/docs`

### Frontend

```bash
cd frontend
npm install
npm start
```

App runs at `http://localhost:3000`.  
The `"proxy": "http://localhost:8000"` in `package.json` proxies API calls to the backend.

---

## Deployment

### Backend → Render.com (free tier)
1. Push `backend/` to a GitHub repo
2. Create a new **Web Service** on [render.com](https://render.com)
3. Set build command: `pip install -r requirements.txt`
4. Set start command: `uvicorn main:app --host 0.0.0.0 --port $PORT`
5. Note the service URL (e.g. `https://windscope-api.onrender.com`)

### Frontend → Vercel
1. Update `frontend/vercel.json` — replace `https://your-backend.onrender.com` with your Render URL
2. Push `frontend/` to GitHub
3. Import into [vercel.com](https://vercel.com), set framework to **Create React App**
4. Set env var `REACT_APP_API_URL` to your Render backend URL

---

## App Features

- **Date range picker** — constrained to January 2024 (BMRS data window)
- **Forecast horizon slider** — 0–48h, filters forecasts published at least N hours before target time
- **Dual line chart** — Actual (cyan) vs Forecast (green), 30-min resolution
- **Stats bar** — Live MAE, Bias, MAPE, P99 error computed from visible data
- **Responsive** — works on mobile and desktop

---

## Live Demo
- App: `<add vercel URL>`
- Backend: `<add render URL>`

# Music + Weather + AI

AI-powered music recommendations based on weather, mood, and context. **Spotify API integration** for preview playback and album art.

## How to Run (One Command)

From the project root:

```powershell
cd "D:\music with weather\MusicAI WEB"
.\run.ps1
```

This script:
1. **Builds the Next.js frontend** (if Node.js is installed) and copies it to the backend
2. **Starts the backend** at http://127.0.0.1:8000
3. **Serves the Next.js UI** when you open http://127.0.0.1:8000

**Requires Node.js** – install from [nodejs.org](https://nodejs.org) if needed.

---

## Manual Run

**1. Build frontend:**
```powershell
cd frontend-next
npm install
npm run build
```

**2. Start backend:**
```powershell
cd backend
..\venv\Scripts\Activate.ps1
uvicorn app.main:app --reload --host 127.0.0.1
```

**3. Open** http://127.0.0.1:8000 – Next.js UI (Spotify-style design).

---

## Configuration

Edit `backend/app/.env` and set:

- `GEMINI_API_KEY` – for AI chat ([get key](https://aistudio.google.com/apikey))
- `SPOTIFY_CLIENT_ID` + `SPOTIFY_CLIENT_SECRET` – **required for song covers, previews, and artist pages**  
  → [Spotify Dashboard](https://developer.spotify.com/dashboard) → Create app → Settings → copy Client ID & Client Secret

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| GET | /recommend/trending | Trending songs |
| GET | /recommend/search?q=&genre=&mood= | Search |
| GET | /recommend/{city}?mood=&weather_type=&temp=&humidity= | Legacy GET |
| POST | /recommend | Full recommendation (JSON body) |
| POST | /chat | AI chat |
| POST | /auth/login | Login (placeholder) |
| POST | /auth/signup | Sign up (placeholder) |

## Dataset

`backend/app/data/agent_ready_weather_music.csv` — accepts **any location** (city, country). Unknown places are inferred as coastal/inland/mountain for matching.

## Architecture

See [ARCHITECTURE.md](./ARCHITECTURE.md) for feature mapping, agent design, and scalability notes.

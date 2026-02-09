# Music + Weather + AI - Next.js Frontend

Spotify-inspired music recommendation UI with weather vibes and AI elements. **Integrated with FastAPI backend.**

## Tech Stack

- Next.js 14 (App Router)
- React 18
- TypeScript
- Tailwind CSS
- Framer Motion

## Run

```bash
cd frontend-next
npm install
cp .env.local.example .env.local   # Set NEXT_PUBLIC_API_URL=http://localhost:8000
npm run dev
```

Open http://localhost:3000. **Start the backend first** (port 8000) for API features.

## Backend Integration

- **Home** – Trending songs from `/recommend/trending`
- **Weather & Mood** – Recommendations from `POST /recommend`
- **Search** – Results from `/recommend/search`
- **AI Chat** – Responses from `POST /chat`

Set `NEXT_PUBLIC_API_URL` in `.env.local` for production (e.g. `https://api.example.com`).

## Pages

- **/** - Home: Hero, featured songs, playlists
- **/search** - Search tracks and artists
- **/weather-mood** - Weather & mood form, recommendations
- **/chat** - AI chat (real backend when available)
- **/auth/login** - Login (UI only)
- **/auth/signup** - Sign up (UI only)

## Features

- Glassmorphism cards
- Spotify green + weather gradients + AI purple
- Mini player (floating)
- Animated transitions
- Responsive design

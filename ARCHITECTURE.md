# Music + Weather + AI — Architecture & Design

## 1. Feature Mapping

### Dataset Columns (agent_ready_weather_music.csv)

| Column | Category | Usage |
|--------|----------|-------|
| **Temperature** | Weather | Maps to genre: ≥30°→Pop, ≤15°→Jazz |
| **Humidity** | Weather | ≥70%→Chill |
| **Wind Speed** | Internal | Not yet used; could affect energy |
| **Precipitation (%)** | Weather | Implicit in Weather Type |
| **Cloud Cover** | Internal | Part of Weather Type |
| **Atmospheric Pressure** | Internal | Future: mood correlation |
| **UV Index** | Internal | Future: energy mapping |
| **Season** | Internal | Could refine genre |
| **Visibility (km)** | Internal | Unused |
| **Location** | Required | coastal, inland, mountain — filters tracks |
| **Weather Type** | Required/Derived | Sunny, Cloudy, Rainy, Snowy → genre |
| **weather_genre** | Derived | Pre-computed from weather |
| **Track, Artist** | Output | Returned in recommendations |
| **Tempo, Energy, Danceability, Valence, Acousticness** | Model | Used for mood-based filtering |
| **genre, predicted_genre** | Model | Primary filter for recommendations |

### User Input (minimal)

- **Location** (required): coastal | inland | mountain
- **Mood** (optional): relaxed, energetic, happy, sad, chill, focused, creative, romantic
- **Weather** (optional): Sunny, Cloudy, Rainy, Snowy
- **Time of day** (optional): morning, afternoon, evening, night
- **Activity** (optional): working, exercising, relaxing

### Feature Contribution

| Feature | Genre selection | Song ranking | Artist recommendation |
|---------|-----------------|--------------|------------------------|
| Location | Filters available tracks | — | — |
| Weather | Maps to genre (Lo-fi/Rain, Pop/Sun, Jazz/Cold, Chill/Humid) | — | — |
| Mood | Overrides or refines genre; maps to Energy/Valence ranges | Filters by Energy & Valence | — |
| predicted_genre | Primary filter | — | — |
| Energy, Valence | — | Refines for mood | — |

---

## 2. Multi-Role Agent Design

### Agent Responsibilities

| Agent | Role | Inputs | Outputs |
|-------|------|--------|---------|
| **Weather reasoning** | Map weather → genre | weather_type, temp, humidity | genre (Lo-fi, Pop, Jazz, Chill, Indie) |
| **Mood inference** | Map mood → genre + audio features | mood | genre, (energy_range, valence_range) |
| **Music intelligence** | Select and rank tracks | location, genre, optional feature filters | ranked song list |
| **Conversational AI** | Natural dialogue, explain recommendations | user message, context | chat response |

### Flow

1. User provides location + optional mood/weather.
2. **Mood inference** (if mood): returns genre + Energy/Valence range.
3. **Weather reasoning** (if no mood): returns genre from weather.
4. **Music intelligence**: filters by location + genre, optionally by Energy/Valence, samples N tracks.
5. **Conversational AI**: explains picks in natural language (e.g. “Since it’s evening and you’re feeling relaxed…”).

---

## 3. LLM (Gemini) Integration

### Setup

- API key: `GEMINI_API_KEY` or `GOOGLE_API_KEY` in environment.
- Model: `gemini-1.5-flash`.
- Fallback: dummy response if key is missing.

### Prompt Strategy

- **System prompt**: Defines role as a friendly music assistant; asks about mood/weather when relevant; explains recommendations.
- **Context injection**: mood, location, weather, time_of_day passed as structured context.
- **Conversation history**: Supported for multi-turn chat (schema ready).

### Example Behavior

> “Since it’s evening and you’re feeling relaxed, I chose low-energy, acoustic tracks.”

---

## 4. Backend Architecture (FastAPI)

### Routes

| Method | Path | Description |
|--------|------|-------------|
| GET | / | Home (legacy HTML) |
| GET | /chat | Chat page (legacy HTML) |
| GET | /health | Health check |
| GET | /recommend/trending | Trending songs |
| GET | /recommend/search | Search by q, genre, mood |
| GET | /recommend/{city} | Legacy GET recommendations |
| POST | /recommend | Full recommendation (body: RecommendRequest) |
| POST | /chat | Chat with AI |
| POST | /auth/login | Login (placeholder) |
| POST | /auth/signup | Sign up (placeholder) |

### Structure

```
app/
├── main.py         # App, CORS, routes
├── agents/
│   └── music_agent.py   # Recommendation logic
├── llm/
│   └── gemini.py       # Gemini integration
├── routes/
│   ├── recommend.py
│   ├── chat.py
│   └── auth.py
├── schemas/
│   └── request.py
└── data/
    └── agent_ready_weather_music.csv
```

---

## 5. Frontend Architecture (React)

### Pages

| Route | Page | Purpose |
|-------|------|---------|
| / | Home | Intro, trending songs |
| /mood-weather | Mood & Weather | Form → recommendations |
| /chat | AI Chat | Conversational recommendations |
| /search | Search | Search by query, genre, mood |
| /login, /signup | Auth | Placeholder auth UI |

### Components

- `Layout`: Header, nav, footer
- `SongCard`: Track display with play affordance

---

## 6. Future Scalability

1. **Weather API**: Auto-fetch weather from OpenWeatherMap or similar using location.
2. **Spotify integration**: Use Spotify API for previews and playback.
3. **User preferences**: Store likes/history for personalization.
4. **Auth**: Replace placeholder with JWT or OAuth (e.g. Supabase, Auth0).
5. **Recommendation model**: Train ML model on listen history for better ranking.
6. **Caching**: Redis for trending/search and frequent queries.
7. **Async data loading**: Load CSV in worker; use DB (PostgreSQL) for large catalogs.

from fastapi import APIRouter, Query
from app.agents.music_agent import get_recommendations, search_songs, get_trending
from app.schemas.request import RecommendRequest
from app.spotify import enrich_track, search_spotify

router = APIRouter()


def _enrich_songs(songs: list[dict]) -> list[dict]:
    """Add Spotify preview_url and image_url to songs when available."""
    enriched = []
    for s in songs:
        track_name = s.get("Track", "")
        artist_name = s.get("Artist", "")
        spotify = enrich_track(track_name, artist_name) if track_name and artist_name else None
        out = dict(s)
        if spotify:
            out["preview_url"] = spotify.get("preview_url")
            out["image_url"] = spotify.get("image_url")
        enriched.append(out)
    return enriched


@router.get("/trending")
def trending(
    limit: int = Query(12, ge=1, le=24),
    weather_type: str = Query(None, description="Filter by weather: Sunny, Rainy, Cloudy - for weather-related picks"),
    enrich: bool = Query(True, description="Enrich with Spotify preview URLs and album art"),
):
    """Get trending songs. Optional weather_type filters by genre (Sunny=Pop/Chill, Rainy=Lo-fi, Cloudy=Chill/Indie)."""
    songs = get_trending(limit=limit, weather_type=weather_type)
    if enrich:
        songs = _enrich_songs(songs)
    return {"songs": songs}


@router.get("/playlists")
def get_playlists(enrich: bool = Query(True)):
    """Get weather-themed playlists with Spotify covers. Sunny, Rainy, Night."""
    playlists_config = [
        {"id": "sunny", "name": "Sunny Vibes", "description": "Perfect for bright days", "query": "sunny pop upbeat"},
        {"id": "rainy", "name": "Rainy Lo-fi", "description": "Chill beats for rainy days", "query": "rainy lofi chill"},
        {"id": "night", "name": "Night Drive", "description": "Late night energy", "query": "night drive indie"},
    ]
    result = []
    for p in playlists_config:
        tracks = search_spotify(p["query"], limit=4) if enrich else []
        cover_url = tracks[0].get("image_url") if tracks else None
        result.append({
            "id": p["id"],
            "name": p["name"],
            "description": p["description"],
            "image_url": cover_url,
            "tracks": [
                {"Track": t["name"], "Artist": t["artist"], "preview_url": t.get("preview_url"), "image_url": t.get("image_url")}
                for t in tracks
            ],
        })
    return {"playlists": result}


@router.get("/search")
def search(
    q: str = Query(None),
    genre: str = Query(None),
    mood: str = Query(None),
    limit: int = Query(10, ge=1, le=50),
    enrich: bool = Query(True, description="Enrich with Spotify preview URLs and album art"),
):
    """Search songs by query, genre, or mood filter."""
    result = search_songs(query=q, genre=genre, mood=mood, limit=limit)
    if enrich and result.get("songs"):
        result["songs"] = _enrich_songs(result["songs"])
    return result


@router.get("/{city}")
def recommend_songs_get(
    city: str,
    weather_type: str = Query(None, description="Sunny, Cloudy, Rainy, Snowy"),
    temp: float = Query(None, description="Temperature in Celsius"),
    humidity: float = Query(None, ge=0, le=100),
    mood: str = Query(None),
    limit: int = Query(10, ge=1, le=20),
):
    """GET endpoint for backward compatibility. Use POST /recommend for full features."""
    return get_recommendations(
        location=city,
        weather_type=weather_type,
        temp=temp,
        humidity=humidity,
        mood=mood,
        limit=limit,
    )


@router.post("")
def recommend_songs_post(request: RecommendRequest):
    """Full recommendation with mood, weather, time, activity."""
    result = get_recommendations(
        location=request.location,
        weather_type=request.weather_type,
        temp=request.temperature,
        humidity=request.humidity,
        mood=request.mood,
        time_of_day=request.time_of_day,
        activity=request.activity,
        limit=request.limit,
    )
    if request.enrich_spotify and result.get("recommended_songs"):
        result["recommended_songs"] = _enrich_songs(result["recommended_songs"])
    return result

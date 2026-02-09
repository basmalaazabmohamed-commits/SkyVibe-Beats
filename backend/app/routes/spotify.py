"""Spotify API proxy routes."""
from fastapi import APIRouter, Query

from app.spotify import search_spotify, enrich_track, search_artist, get_artist_tracks

router = APIRouter()


@router.get("/search")
def spotify_search(
    q: str = Query(..., min_length=1),
    limit: int = Query(10, ge=1, le=50),
):
    """Search Spotify for tracks. Returns preview URLs and album art."""
    results = search_spotify(q, limit=limit)
    return {"tracks": results, "count": len(results)}


@router.get("/artist")
def spotify_artist(q: str = Query(..., min_length=1)):
    """Search Spotify for artist. Returns artist with image_url."""
    result = search_artist(q)
    if result:
        return {"ok": True, "artist": result}
    return {"ok": False, "artist": None}


@router.get("/artist/{artist_name}/tracks")
def spotify_artist_tracks(
    artist_name: str,
    limit: int = Query(20, ge=1, le=50),
):
    """Get artist's top tracks from Spotify."""
    tracks = get_artist_tracks(artist_name, limit=limit)
    return {"tracks": tracks, "artist": artist_name, "count": len(tracks)}


@router.get("/enrich")
def spotify_enrich(
    title: str = Query(...),
    artist: str = Query(...),
):
    """Enrich a track with Spotify preview URL and album art."""
    result = enrich_track(title, artist)
    if result:
        return {"ok": True, "track": result}
    return {"ok": False, "track": None}

"""
Spotify Web API integration.
Uses Client Credentials flow for server-side search and track enrichment.
Requires SPOTIFY_CLIENT_ID and SPOTIFY_CLIENT_SECRET in .env
"""
import os
import base64
import json
import urllib.error
import urllib.parse
import urllib.request
from typing import Optional

def _get_token() -> Optional[str]:
    client_id = os.getenv("SPOTIFY_CLIENT_ID", "").strip()
    client_secret = os.getenv("SPOTIFY_CLIENT_SECRET", "").strip()
    if not client_id or not client_secret:
        return None
    try:
        creds = base64.b64encode(f"{client_id}:{client_secret}".encode()).decode()
        req = urllib.request.Request(
            "https://accounts.spotify.com/api/token",
            data="grant_type=client_credentials".encode(),
            headers={
                "Authorization": f"Basic {creds}",
                "Content-Type": "application/x-www-form-urlencoded",
            },
            method="POST",
        )
        with urllib.request.urlopen(req, timeout=10) as res:
            data = json.loads(res.read().decode())
            return data.get("access_token")
    except Exception:
        return None


def search_spotify(query: str, limit: int = 10) -> list[dict]:
    """Search Spotify for tracks. Returns list of track objects with preview_url, album art."""
    token = _get_token()
    if not token or not query or not str(query).strip():
        return []
    try:
        q = urllib.parse.quote(str(query).strip())
        url = f"https://api.spotify.com/v1/search?q={q}&type=track&limit={limit}"
        req = urllib.request.Request(url, headers={"Authorization": f"Bearer {token}"})
        with urllib.request.urlopen(req, timeout=10) as res:
            data = json.loads(res.read().decode())
            items = data.get("tracks", {}).get("items", [])
            return [
                {
                    "id": t["id"],
                    "name": t["name"],
                    "artist": t["artists"][0]["name"] if t.get("artists") else "",
                    "album": t["album"]["name"] if t.get("album") else "",
                    "preview_url": t.get("preview_url"),
                    "image_url": t["album"]["images"][0]["url"] if t.get("album", {}).get("images") else None,
                    "duration_ms": t.get("duration_ms"),
                }
                for t in items
            ]
    except Exception:
        return []


def enrich_track(title: str, artist: str) -> Optional[dict]:
    """Look up a track on Spotify by title and artist. Returns preview_url and image_url if found.
    Prefers tracks that have 30-sec previews when available."""
    # Try exact match first (get several to find one with preview)
    results = search_spotify(f"track:{title} artist:{artist}", limit=8)
    for r in results:
        if r.get("preview_url"):
            return r
    if results:
        first = results[0]
        # No preview on exact match: try artist's top tracks (often have previews)
        if artist:
            top = get_artist_tracks(artist, limit=10)
            for r in top:
                if r.get("preview_url"):
                    return r
        # Fallback: broader search by artist + partial title
        if title:
            fallback = search_spotify(f"artist:{artist} {title[:30]}", limit=10)
            for r in fallback:
                if r.get("preview_url"):
                    return r
        return first
    # Last resort: artist + title as plain query
    if title and artist:
        results = search_spotify(f"{artist} {title[:40]}", limit=10)
        for r in results:
            if r.get("preview_url"):
                return r
        if results:
            return results[0]
    return None


def search_artist(artist_name: str) -> Optional[dict]:
    """Search Spotify for artist. Returns artist with image_url and id."""
    token = _get_token()
    if not token or not artist_name or not str(artist_name).strip():
        return None
    try:
        q = urllib.parse.quote(str(artist_name).strip())
        url = f"https://api.spotify.com/v1/search?q={q}&type=artist&limit=1"
        req = urllib.request.Request(url, headers={"Authorization": f"Bearer {token}"})
        with urllib.request.urlopen(req, timeout=10) as res:
            data = json.loads(res.read().decode())
            items = data.get("artists", {}).get("items", [])
            if items:
                a = items[0]
                img = a["images"][0]["url"] if a.get("images") else None
                return {
                    "id": a["id"],
                    "name": a["name"],
                    "image_url": img,
                    "followers": a.get("followers", {}).get("total"),
                }
    except Exception:
        pass
    return None


def get_artist_tracks(artist_name: str, limit: int = 20) -> list[dict]:
    """Get tracks by artist from Spotify (top tracks)."""
    token = _get_token()
    if not token or not artist_name or not str(artist_name).strip():
        return []
    try:
        # First find artist
        artist = search_artist(artist_name)
        if not artist:
            return []
        aid = artist["id"]
        url = f"https://api.spotify.com/v1/artists/{aid}/top-tracks?market=US"
        req = urllib.request.Request(url, headers={"Authorization": f"Bearer {token}"})
        with urllib.request.urlopen(req, timeout=10) as res:
            data = json.loads(res.read().decode())
            items = data.get("tracks", [])[:limit]
            return [
                {
                    "id": t["id"],
                    "name": t["name"],
                    "artist": t["artists"][0]["name"] if t.get("artists") else artist_name,
                    "album": t["album"]["name"] if t.get("album") else "",
                    "preview_url": t.get("preview_url"),
                    "image_url": t["album"]["images"][0]["url"] if t.get("album", {}).get("images") else None,
                    "duration_ms": t.get("duration_ms"),
                }
                for t in items
            ]
    except Exception:
        pass
    return []

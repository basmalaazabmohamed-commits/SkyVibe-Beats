"""
Multi-role music recommendation agent.
- Weather reasoning: maps weather conditions to genres
- Mood inference: maps user mood to audio features (Energy, Valence, Acousticness)
- Music intelligence: ranks and selects tracks
"""
import os
import pandas as pd
from typing import Optional

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DATA_PATH = os.path.join(BASE_DIR, "..", "data", "agent_ready_weather_music.csv")
df = pd.read_csv(DATA_PATH)

# Valid dataset values
LOCATIONS = ["coastal", "inland", "mountain"]
WEATHER_TYPES = ["Sunny", "Cloudy", "Rainy", "Snowy"]
GENRES = ["Chill", "Indie", "Jazz", "Pop", "Lo-fi"]

# Mood -> (genre_hint, energy_range, valence_range) - approximate mapping
MOOD_TO_FEATURES = {
    "relaxed": ("Chill", (0.2, 0.5), (0.4, 0.7)),
    "chill": ("Chill", (0.2, 0.5), (0.3, 0.7)),
    "energetic": ("Pop", (0.6, 1.0), (0.5, 1.0)),
    "happy": ("Pop", (0.5, 0.9), (0.7, 1.0)),
    "sad": ("Lo-fi", (0.1, 0.4), (0.0, 0.4)),
    "melancholic": ("Lo-fi", (0.1, 0.4), (0.0, 0.4)),
    "focused": ("Indie", (0.3, 0.6), (0.3, 0.7)),
    "creative": ("Jazz", (0.4, 0.7), (0.4, 0.8)),
    "romantic": ("Jazz", (0.3, 0.6), (0.5, 0.9)),
    "nostalgic": ("Indie", (0.3, 0.6), (0.3, 0.6)),
    "default": ("Chill", (0.2, 0.7), (0.3, 0.8)),
}


def _normalize_mood(mood: Optional[str]) -> str:
    if not mood or not str(mood).strip():
        return "default"
    return str(mood).lower().strip()


def map_weather_to_genre(weather_type: Optional[str], temp: Optional[float], humidity: Optional[float]) -> str:
    """Weather reasoning agent: maps weather conditions to genre."""
    if weather_type and str(weather_type).lower() in ("rainy", "rain"):
        return "Lo-fi"
    if temp is not None and temp >= 30:
        return "Pop"
    if temp is not None and temp <= 15:
        return "Jazz"
    if humidity is not None and humidity >= 70:
        return "Chill"
    return "Indie"


def get_genre_from_mood(mood: Optional[str]) -> str:
    """Mood inference agent: maps user mood to genre hint."""
    m = _normalize_mood(mood)
    for key, (genre, _, _) in MOOD_TO_FEATURES.items():
        if key in m or m in key:
            return genre
    return MOOD_TO_FEATURES["default"][0]


def _infer_location_type(location: str) -> str:
    """
    Infer coastal/inland/mountain from any location string.
    Uses keywords; unknown locations default to inland for variety.
    """
    loc = location.lower().strip()
    coastal_keywords = ["coast", "beach", "sea", "ocean", "island", "port", "bay", "miami", "barcelona", "sydney", "tokyo", "london", "nyc", "rio"]
    mountain_keywords = ["mountain", "alps", "himalaya", "denver", "zurich", "colorado", "swiss", "ski"]
    if any(k in loc for k in coastal_keywords):
        return "coastal"
    if any(k in loc for k in mountain_keywords):
        return "mountain"
    return "inland"


def get_recommendations(
    location: str,
    weather_type: Optional[str] = None,
    temp: Optional[float] = None,
    humidity: Optional[float] = None,
    mood: Optional[str] = None,
    time_of_day: Optional[str] = None,
    activity: Optional[str] = None,
    limit: int = 10,
) -> dict:
    """
    Main recommendation logic. Accepts ANY location on earth.
    Unknown locations are inferred (coastal/inland/mountain) or use full dataset.
    """
    if not location or not str(location).strip():
        return {"error": "Please enter a location (city, country, or coastal/inland/mountain)."}

    loc_lower = str(location).lower().strip()

    # If in dataset, use it; else infer type from location name
    if loc_lower in [l.lower() for l in LOCATIONS]:
        location_data = df[df["Location"].str.lower() == loc_lower]
        inferred_loc = loc_lower
    else:
        inferred_loc = _infer_location_type(location)
        location_data = df[df["Location"].str.lower() == inferred_loc]
        if location_data.empty:
            location_data = df  # Use full dataset for any unknown place

    # Determine genre: mood takes precedence if provided, else weather
    if mood:
        genre = get_genre_from_mood(mood)
    else:
        genre = map_weather_to_genre(weather_type, temp, humidity)

    # Filter by genre (use predicted_genre - matches dataset)
    genre_songs = location_data[location_data["predicted_genre"] == genre]

    if genre_songs.empty:
        genre_songs = df[df["predicted_genre"] == genre]

    if genre_songs.empty:
        return {
            "location": location,
            "weather_genre": genre,
            "recommended_songs": [],
            "message": "No songs available for this combination",
            "explanation": f"Could not find {genre} tracks for {location}",
        }

    # Optional: refine by mood-based audio features
    if mood:
        m = _normalize_mood(mood)
        for key, (_, energy_range, valence_range) in MOOD_TO_FEATURES.items():
            if key in m or m in key:
                low_e, high_e = energy_range
                low_v, high_v = valence_range
                genre_songs = genre_songs[
                    (genre_songs["Energy"] >= low_e) & (genre_songs["Energy"] <= high_e) &
                    (genre_songs["Valence"] >= low_v) & (genre_songs["Valence"] <= high_v)
                ]
                if genre_songs.empty:
                    genre_songs = location_data[location_data["predicted_genre"] == genre]
                break

    # Sample and build response
    n = min(limit, len(genre_songs))
    sample = genre_songs.sample(n=n, replace=(n > len(genre_songs)))

    songs = []
    for _, row in sample.iterrows():
        songs.append({
            "Track": row["Track"],
            "Artist": row["Artist"],
            "genre": row["predicted_genre"],
            "Energy": round(float(row["Energy"]), 2),
            "Valence": round(float(row["Valence"]), 2),
        })

    explanation = _build_explanation(genre, mood, weather_type, location)
    if loc_lower not in [l.lower() for l in LOCATIONS]:
        explanation += f" (Generalized {location} to {inferred_loc} for matching.)"

    return {
        "location": location,
        "weather_genre": genre,
        "mood_used": mood or None,
        "recommended_songs": songs,
        "explanation": explanation,
    }


def _build_explanation(genre: str, mood: Optional[str], weather: Optional[str], location: str) -> str:
    parts = [f"Selected {genre} for {location}"]
    if mood:
        parts.append(f"matching your {mood} mood")
    if weather:
        parts.append(f"with {weather} weather")
    return " ".join(parts) + "."


def search_songs(
    query: Optional[str] = None,
    genre: Optional[str] = None,
    mood: Optional[str] = None,
    limit: int = 10,
) -> dict:
    """Search songs by track/artist name, genre, or mood filter."""
    result = df.copy()

    if query and str(query).strip():
        q = str(query).lower().strip()
        mask = (
            result["Track"].str.lower().str.contains(q, na=False) |
            result["Artist"].str.lower().str.contains(q, na=False)
        )
        result = result[mask]

    if genre and genre in GENRES:
        result = result[result["predicted_genre"] == genre]

    if mood:
        g = get_genre_from_mood(mood)
        result = result[result["predicted_genre"] == g]

    if result.empty:
        return {"songs": [], "message": "No matching songs found"}

    n = min(limit, len(result))
    sample = result.sample(n=n)
    songs = [
        {"Track": r["Track"], "Artist": r["Artist"], "genre": r["predicted_genre"]}
        for _, r in sample.iterrows()
    ]
    return {"songs": songs}


WEATHER_TO_GENRES = {
    "sunny": ["Pop", "Chill"],
    "rainy": ["Lo-fi", "Chill"],
    "cloudy": ["Chill", "Indie"],
    "snowy": ["Jazz", "Chill"],
}


def get_trending(limit: int = 12, weather_type: Optional[str] = None) -> list:
    """Get trending songs. If weather_type given, filter by matching genres (Sunny=Pop/Chill, Rainy=Lo-fi, etc)."""
    if weather_type and str(weather_type).strip():
        wt = str(weather_type).lower().strip()
        genres = WEATHER_TO_GENRES.get(wt, GENRES)
        subset = df[df["predicted_genre"].isin(genres)]
        if subset.empty:
            subset = df
        n = min(limit, len(subset))
        sample = subset.sample(n=n, replace=(n > len(subset)))
    else:
        samples = []
        for g in GENRES:
            sub = df[df["predicted_genre"] == g]
            if not sub.empty:
                n = min(limit // len(GENRES) + 1, len(sub))
                samples.append(sub.sample(n=n))
        if not samples:
            return []
        combined = pd.concat(samples, ignore_index=True).sample(frac=1)
        sample = combined.head(limit)
    return [
        {"Track": r["Track"], "Artist": r["Artist"], "genre": r["predicted_genre"]}
        for _, r in sample.iterrows()
    ]

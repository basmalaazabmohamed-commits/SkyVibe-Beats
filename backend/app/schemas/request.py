from typing import Optional, List
from pydantic import BaseModel, Field


class ChatRequest(BaseModel):
    message: str
    mood: Optional[str] = None
    location: Optional[str] = None
    weather_type: Optional[str] = None
    time_of_day: Optional[str] = None
    conversation_history: Optional[List[dict]] = None


class RecommendRequest(BaseModel):
    """Full recommendation request with mood, weather, and context."""
    location: str = Field(..., description="Any city, country, or coastal/inland/mountain")
    mood: Optional[str] = Field(None, description="User mood: relaxed, energetic, sad, happy, etc.")
    weather_type: Optional[str] = Field(None, description="Sunny, Cloudy, Rainy, Snowy")
    temperature: Optional[float] = Field(None, ge=-50, le=60)
    humidity: Optional[float] = Field(None, ge=0, le=100)
    time_of_day: Optional[str] = Field(None, description="morning, afternoon, evening, night")
    activity: Optional[str] = Field(None, description="working, exercising, relaxing, etc.")
    limit: int = Field(10, ge=1, le=20)
    enrich_spotify: bool = Field(True, description="Enrich with Spotify preview URLs and album art")

from fastapi import APIRouter
from app.schemas.request import ChatRequest
from app.llm.gemini import ask_gemini

router = APIRouter()


@router.post("")
def chat_with_ai(request: ChatRequest):
    """
    Conversational AI - understands mood, weather, recommends music.
    Pass context (mood, location, weather) for better recommendations.
    """
    context = {}
    if request.mood:
        context["mood"] = request.mood
    if request.location:
        context["location"] = request.location
    if request.weather_type:
        context["weather"] = request.weather_type
    if request.time_of_day:
        context["time"] = request.time_of_day

    response = ask_gemini(
        question=request.message,
        context=context if context else None,
        conversation_history=request.conversation_history,
    )
    return {"response": response}

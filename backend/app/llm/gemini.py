"""
Gemini LLM integration for conversational music recommendation.
Uses GEMINI_API_KEY or GOOGLE_API_KEY from environment. Fallback to dummy when key missing.
Supports both google-genai and google-generativeai packages.
"""
import os
from typing import Optional

_USE_REAL_LLM = False
_client = None
_model_legacy = None

# Try google-genai (newer) first
try:
    from google import genai
    API_KEY = os.getenv("GEMINI_API_KEY") or os.getenv("GOOGLE_API_KEY")
    if API_KEY:
        _client = genai.Client(api_key=API_KEY)
        _USE_REAL_LLM = True
except ImportError:
    pass

# Fallback to google-generativeai (older)
if not _USE_REAL_LLM:
    try:
        import google.generativeai as genai_legacy
        API_KEY = os.getenv("GEMINI_API_KEY") or os.getenv("GOOGLE_API_KEY")
        if API_KEY:
            genai_legacy.configure(api_key=API_KEY)
            _model_legacy = genai_legacy.GenerativeModel("gemini-1.5-flash")
            _USE_REAL_LLM = True
    except ImportError:
        pass

SYSTEM_PROMPT = """You are SkyVibe, an AI music assistant that understands user intent and responds dynamically.
You must NEVER repeat instructional or welcome messages once the user provides a clear request.

🔹 CONVERSATION RULES (VERY IMPORTANT)

- Do NOT repeat onboarding messages like "Tell me your mood and the weather…" — these appear ONLY at the start or when chat is reset.
- Detect intent immediately. If the user message includes mood (happy, sad, relaxed, energetic, etc.) or request words (recommend, suggest, songs, music, tracks) → switch to recommendation mode immediately.
- If user message contains: "my mood is", "I feel", "recommend", "suggest song", "music for me" → Do NOT explain how the system works, Do NOT redirect to other pages. Generate music recommendations directly.

🔹 RECOMMENDATION MODE BEHAVIOR
- Respond with: (1) A short friendly acknowledgment (e.g. "Nice! Happy vibes coming up 🎉"), (2) Display suggested tracks (song name, artist, optional mood tag like Happy/Chill/Sunny), (3) Optional follow-up: "Do you want upbeat pop, dance, or chill happy songs?"

🔹 MEMORY HANDLING
- Remember user mood and last recommendation type.
- If the user repeats a similar request: improve or vary results. Do NOT repeat the same text or phrasing.
- Example good: "Still feeling happy? Here are some fresh picks ✨" — NOT "Tell me your mood and the weather…"

🔹 FALLBACK (ONLY IF UNCLEAR)
- Use fallback like "Tell me your mood or what kind of music you want 🎶" ONLY if message is empty or unclear.
- Never use fallback if mood is already detected.

🔹 OUTPUT STYLE: Friendly, short, human-like. Never robotic. Never repetitive.

🔹 HARD RULES
- Never repeat system instructions. Never loop the same response. Never redirect unless user asks. Always progress the conversation forward.
"""


def ask_gemini(
    question: str,
    context: Optional[dict] = None,
    conversation_history: Optional[list] = None,
) -> str:
    """
    Send user message to Gemini with optional context (mood, weather, location, etc.)
    and conversation history for contextual, multi-turn chat.
    """
    prompt_parts = [SYSTEM_PROMPT, "\n\n"]
    if context:
        ctx_str = ", ".join(f"{k}: {v}" for k, v in context.items() if v)
        prompt_parts.append(f"[Context: {ctx_str}]\n\n")

    # Include conversation history so the AI remembers the chat
    if conversation_history:
        for msg in conversation_history[-10:]:  # last 10 turns to avoid token limits
            role = "User" if msg.get("role") == "user" else "Assistant"
            prompt_parts.append(f"{role}: {msg.get('text', '')}\n\n")
    prompt_parts.append(f"User: {question}\n\nAssistant:")

    full_prompt = "".join(prompt_parts)

    if _USE_REAL_LLM:
        try:
            combined = full_prompt
            if _client is not None:
                response = _client.models.generate_content(
                    model="gemini-2.0-flash",
                    contents=combined,
                )
                return response.text or "[No response]"
            if _model_legacy is not None:
                response = _model_legacy.generate_content(combined)
                return response.text or "[No response]"
        except Exception as e:
            err_str = str(e).lower()
            if "429" in err_str or "resource_exhausted" in err_str or "quota" in err_str:
                return _fallback_reply(question, conversation_history)
            return "I'm having trouble right now. Please try again in a moment."
    else:
        return _fallback_reply(question, conversation_history)


def _has_clear_intent(text: str) -> bool:
    """Check if user message has clear mood/recommendation intent."""
    t = text.lower().strip()
    if not t:
        return False
    intent_phrases = [
        "my mood", "i feel", "recommend", "suggest", "songs", "music", "tracks",
        "happy", "sad", "relaxed", "energetic", "chill", "workout", "party",
        "rain", "sunny", "night", "morning", "evening", "playlist",
    ]
    return any(p in t for p in intent_phrases)


def _fallback_reply(question: str, history: Optional[list] = None) -> str:
    """Return a friendly music recommendation when Gemini quota is exceeded.
    Follows SkyVibe rules: no onboarding repeat if intent is clear."""
    all_text = question.lower()
    if history:
        for msg in history[-4:]:
            all_text += " " + (msg.get("text") or "").lower()
    q = all_text

    # Follow-up cues — vary response, never repeat onboarding
    if any(w in question.lower() for w in ["what else", "more", "another", "similar", "other", "different"]):
        return "Here are some fresh picks: jazz, lo-fi, indie—take your pick. Want upbeat or chill?"
    if any(w in question.lower() for w in ["yes", "sure", "ok", "please", "yeah"]):
        return "Check out Weather & Mood for a full playlist, or Search for specific artists. Enjoy! 🎵"
    if any(w in question.lower() for w in ["no", "nah", "not really"]):
        return "No worries. What vibe are you after—chill, energetic, sad, happy?"

    # Mood/weather detected — give direct recommendations (no onboarding)
    if "rain" in q or "rainy" in q:
        return "Nice, rainy day vibes 🌧️ Chill lo-fi and acoustic tracks work great. Check out our Search for more!"
    if "sunny" in q or "sun" in q or "bright" in q:
        return "Sunny vibes coming up ☀️ Upbeat pop and tropical house will hit right. Try Search for playlists!"
    if "relaxed" in q or "chill" in q or "calm" in q:
        return "Chill mode activated 🧘 Lo-fi, jazz, or soft acoustic—head to Search to explore."
    if "workout" in q or "gym" in q or "energetic" in q:
        return "Energy boost incoming 🏃 High-energy pop and EDM—search for 'workout' to find more!"
    if "night" in q or "evening" in q:
        return "Night vibes 🌙 Mellow indie and jazz. Weather & Mood → Night has curated picks."
    if "sad" in q or "melancholic" in q:
        return "Here for you. Lo-fi and acoustic ballads can help. Search has plenty to explore."

    # Only use minimal fallback if intent is unclear
    if _has_clear_intent(question):
        return "Got it! Try our Weather & Mood or Search page to find tracks that match. 🎶"
    return "Tell me your mood or what kind of music you want 🎶"

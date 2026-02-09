import os
try:
    from dotenv import load_dotenv
    from pathlib import Path as _P
    _env = _P(__file__).resolve().parent / ".env"
    if _env.exists():
        load_dotenv(_env)
except ImportError:
    pass

from fastapi import FastAPI, Request
from fastapi.staticfiles import StaticFiles
from fastapi.middleware.cors import CORSMiddleware
from app.routes import recommend, chat, auth, spotify
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent
PROJECT_ROOT = BASE_DIR.parent
FRONTEND_OUT = PROJECT_ROOT / "frontend-next" / "out"
FRONTEND_DIR = BASE_DIR / "frontend"


def _ensure_frontend_build():
    """Copy frontend-next/out to backend/frontend on startup if frontend build exists."""
    if FRONTEND_OUT.exists() and (FRONTEND_OUT / "index.html").exists():
        import shutil
        dst = FRONTEND_DIR
        if dst.exists():
            shutil.rmtree(dst)
        shutil.copytree(FRONTEND_OUT, dst)
        return True
    return FRONTEND_DIR.exists()


_has_frontend = _ensure_frontend_build()
if _has_frontend:
    import sys
    print("Frontend: Next.js UI (from frontend-next build)", file=sys.stderr)
else:
    import sys
    print("Frontend: Legacy templates (run 'npm run build' in frontend-next for Next.js UI)", file=sys.stderr)

# Spotify check
_spotify_ok = bool(os.getenv("SPOTIFY_CLIENT_ID", "").strip() and os.getenv("SPOTIFY_CLIENT_SECRET", "").strip())
if not _spotify_ok:
    import sys
    print("Spotify: Not configured - add SPOTIFY_CLIENT_ID and SPOTIFY_CLIENT_SECRET to backend/app/.env for song covers and artist pages", file=sys.stderr)

app = FastAPI(title="Music + Weather + AI", version="1.0")

# CORS for React / Next.js frontend (local + production)
# When served from same origin (e.g. Render single service), API calls are same-origin.
# Add your deployed URL to CORS_ORIGINS if frontend is hosted separately.
_cors_origins = [
    "http://localhost:3000",
    "http://127.0.0.1:3000",
    "http://localhost:8000",
    "http://127.0.0.1:8000",
]
if extra := os.getenv("CORS_ORIGINS", "").strip():
    _cors_origins.extend(o.strip() for o in extra.split(",") if o.strip())
app.add_middleware(
    CORSMiddleware,
    allow_origins=_cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# API routes
app.include_router(recommend.router, prefix="/recommend", tags=["Recommend"])
app.include_router(chat.router, prefix="/chat", tags=["Chat"])
app.include_router(auth.router, prefix="/auth", tags=["Auth"])
app.include_router(spotify.router, prefix="/spotify", tags=["Spotify"])

@app.get("/health")
def health():
    return {"status": "ok"}


# Serve Next.js frontend (integration - no templates)
from fastapi.responses import FileResponse, HTMLResponse

# Mount Next.js static assets when frontend is built
if FRONTEND_DIR.exists() and (FRONTEND_DIR / "_next").exists():
    app.mount("/_next", StaticFiles(directory=FRONTEND_DIR / "_next"), name="next_static")

# Path map for Next.js static export (trailingSlash: false)
_PATH_MAP = {
    "/": "index",
    "/search": "search",
    "/weather-mood": "weather-mood",
    "/mood-weather": "weather-mood",
    "/chat": "chat",
    "/login": "login",
    "/signup": "signup",
    "/auth/login": "auth/login",
    "/auth/signup": "auth/signup",
    "/artist": "artist",
}

_BUILD_INSTRUCTIONS = """
<!DOCTYPE html><html><head><title>Build Required</title></head><body style="font-family:sans-serif;padding:2rem;max-width:600px;margin:auto;">
<h1>Frontend not built</h1>
<p>Run the integrated setup:</p>
<pre>.\run.ps1</pre>
<p>Or manually:</p>
<pre>cd frontend-next
npm install
npm run build</pre>
<p>Then restart the backend.</p>
</body></html>
"""


_API_PREFIXES = ("recommend/", "spotify/")  # API-only paths


@app.get("/{path:path}", include_in_schema=False)
def serve_frontend(request: Request, path: str):
    """Serve Next.js RSC .txt payloads and HTML pages."""
    # Don't serve frontend for API paths (router should handle these)
    if any(path.startswith(p) for p in _API_PREFIXES):
        from fastapi.responses import JSONResponse
        return JSONResponse({"detail": "Not Found"}, status_code=404)
    if FRONTEND_DIR.exists():
        # Next.js RSC prefetch: /search.txt, /auth/login.txt, /artist.txt, etc.
        if path.endswith(".txt"):
            fp = (FRONTEND_DIR / path).resolve()
            if fp.is_file() and str(fp).startswith(str(FRONTEND_DIR.resolve())):
                return FileResponse(fp, media_type="text/x-component")
        # HTML pages: map URL path to route
        url_path = request.url.path.rstrip("/") or "/"
        route = _PATH_MAP.get(url_path, "index")
        for try_path in [
            FRONTEND_DIR / route / "index.html",
            FRONTEND_DIR / f"{route}.html",
            FRONTEND_DIR / "index.html",
        ]:
            if try_path.exists():
                return FileResponse(try_path)
    return HTMLResponse(_BUILD_INSTRUCTIONS, status_code=503)

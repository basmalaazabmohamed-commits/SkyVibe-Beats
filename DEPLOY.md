# Deploy SkyVibe Beats to the Web

Host the app for free on **Render.com** so anyone can try it.

## Option 1: Render.com (recommended, free tier)

### 1. Push your code to GitHub

```bash
cd "D:\music with weather\MusicAI WEB"
git init
git add .
git commit -m "Initial commit"
git remote add origin https://github.com/YOUR_USERNAME/skyvibe-beats.git
git push -u origin main
```

### 2. Deploy on Render

1. Go to [render.com](https://render.com) and sign up (free).
2. Click **New** → **Blueprint**.
3. Connect your GitHub repo and select this project.
4. Render will detect `render.yaml`. Click **Apply**.
5. Wait for the build (5–10 minutes).
6. Your app will be live at `https://skyvibe-beats.onrender.com` (or your chosen name).

### 3. Add environment variables (optional)

In the Render dashboard → your service → **Environment**:

| Variable | Description | Required |
|----------|-------------|----------|
| `GEMINI_API_KEY` | For SkyVibe AI chat | No (fallback responses used) |
| `SPOTIFY_CLIENT_ID` | For song previews & covers | No (Open in Spotify used) |
| `SPOTIFY_CLIENT_SECRET` | For song previews & covers | No |
| `CORS_ORIGINS` | Your Render URL if using a separate frontend | No (same-origin by default) |

### Free tier notes

- Service may sleep after 15 minutes of inactivity.
- First request after sleep can take 30–60 seconds to wake.

---

## Option 2: Docker (VPS, Railway, Fly.io)

```bash
# Build and run
docker build -t skyvibe-beats .
docker run -p 8000:8000 \
  -e GEMINI_API_KEY=your_key \
  -e SPOTIFY_CLIENT_ID=your_id \
  -e SPOTIFY_CLIENT_SECRET=your_secret \
  skyvibe-beats
```

Then open **http://localhost:8000**.

---

## Option 3: Railway.app

1. Go to [railway.app](https://railway.app) and sign up.
2. **New Project** → **Deploy from GitHub repo**.
3. Select this repo.
4. Railway will detect the Dockerfile and deploy.
5. Add env vars in the dashboard (same as above).
6. Open the generated URL.

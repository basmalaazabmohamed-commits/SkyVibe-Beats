# SkyVibe Beats - Production Dockerfile
# Builds frontend + runs backend. Single service deployment.

# Stage 1: Build Next.js frontend
FROM node:20-alpine AS frontend-builder
WORKDIR /app/frontend-next

COPY frontend-next/package*.json ./
RUN npm ci

COPY frontend-next/ ./
RUN npm run build

# Stage 2: Python backend + frontend
FROM python:3.11-slim
WORKDIR /app

# Copy backend and install deps
COPY backend/ ./backend/
RUN pip install --no-cache-dir -r backend/app/requirements.txt

# Copy built frontend into backend/frontend
COPY --from=frontend-builder /app/frontend-next/out ./backend/frontend/

ENV PYTHONPATH=/app/backend
WORKDIR /app/backend
RUN chmod +x entrypoint.sh
EXPOSE 8000
ENTRYPOINT ["./entrypoint.sh"]

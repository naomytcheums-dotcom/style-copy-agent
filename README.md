# Style Copy Agent

![Python](https://img.shields.io/badge/Python-3776AB?style=flat&logo=python&logoColor=white)
![FastAPI](https://img.shields.io/badge/FastAPI-009688?style=flat&logo=fastapi&logoColor=white)
![SQLAlchemy](https://img.shields.io/badge/SQLAlchemy-D71F00?style=flat&logo=python&logoColor=white)
![Pydantic](https://img.shields.io/badge/Pydantic-E92063?style=flat&logo=pydantic&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?style=flat&logo=postgresql&logoColor=white)
![React](https://img.shields.io/badge/React-61DAFB?style=flat&logo=react&logoColor=black)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=flat&logo=vite&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=flat&logo=javascript&logoColor=black)
![Google Gemini](https://img.shields.io/badge/Google_Gemini-8E75B2?style=flat&logo=google&logoColor=white)
![Render](https://img.shields.io/badge/Render-46E3B7?style=flat&logo=render&logoColor=white)
![Vercel](https://img.shields.io/badge/Vercel-000000?style=flat&logo=vercel&logoColor=white)

**[Live demo](https://style-copy-agent.vercel.app)**

<img src="docs/screenshots/dashboard.png" alt="Style Copy Agent dashboard" width="620">

Upload a reference image, describe what you want, and Style Copy Agent generates a brand-new image in the same visual style as your reference — without copying its actual content. Under the hood: a vision model studies the reference image and writes a detailed style description, which is then fed to an image-generation model along with your prompt.

Built as an original full-stack app (FastAPI + React) inspired by an n8n creative-automation workflow, re-architected as a real product where **each user brings and controls their own API key** — no shared or public credentials.

## How it works

1. Drop a reference image (any style you like — a painting, a logo, a photo) and describe what you want generated.
2. A vision-capable LLM analyzes the reference and writes a detailed description of its visual style — colors, technique, composition, even the art movements or artists it resembles. It's instructed never to describe the actual subject/characters, only the style.
3. That style description is combined with your prompt and sent to an image-generation model, which produces 1-4 new images.
4. Results are stored and displayed in a gallery, with the style reference shown alongside for comparison.

## Features

- AI style analysis: a written, human-readable description of what makes a reference image look the way it does
- Style-consistent image generation, 1 to 4 images per request
- Async background processing — upload feels instant while the AI works
- Full gallery with the style reference and generated results side by side
- Clear per-generation status (analyzing, generating, completed, or failed with a specific reason)
- Bring-your-own-key: your own Google API key, never shared

## Tech stack

**Backend:** FastAPI, SQLAlchemy, PostgreSQL (SQLite for local dev), Google Gemini (vision) + Imagen (image generation) via direct REST calls, BackgroundTasks for async processing
**Frontend:** React (Vite)

## Project structure

```
backend/
  app/
    config.py                  settings from environment variables
    database.py                  SQLAlchemy engine + auto schema sync
    models.py                      Generation, GeneratedImage
    routers/
      generations.py                 upload, list, detail, delete, image serving
      status_router.py                config status
    services/
      style_describer.py              Gemini vision style analysis
      image_generator.py               Imagen image generation
      google_errors.py                  clean error extraction from Google API responses
      pipeline.py                        orchestrates the background job
frontend/
  src/
    pages/
      Home.jsx                  upload dropzone + generation list
      GenerationDetail.jsx        style reference + gallery of results
    components/
      Layout.jsx                    masthead nav
```

## Running locally

### Backend

```bash
cd backend
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env   # fill in your own Google API key
uvicorn app.main:app --reload --port 8094
```

### Frontend

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

## Deploying your own instance

**Backend (Render):**
- New Web Service, root directory `backend`
- Build command: `pip install -r requirements.txt`
- Start command: `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
- Environment variables: `DATABASE_URL`, `GOOGLE_API_KEY`, `VISION_MODEL`, `IMAGE_MODEL`, `CORS_ORIGINS`

**Frontend (Vercel):**
- New Project, root directory `frontend`
- Environment variable: `VITE_API_URL` pointing to your Render backend URL

## Status

This is an MVP built for portfolio/demo purposes. It requires your own Google API key — no credentials are shared or included. Note: while the vision/style-description step works on Google's standard API free tier, image generation (Imagen) model availability varies by account and generally requires a Google Cloud project with billing enabled — check which `imagen-*` models your key has access to via the API's `ListModels` endpoint if the default doesn't work.

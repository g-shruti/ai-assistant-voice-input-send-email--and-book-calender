# AI-Powered Voice Assistant

Full-stack voice assistant: speak a command, convert voice to text, extract intent via Vertex AI Gemini, and create Google Calendar events or send Gmail emails.

## Tech stack

- **Frontend**: React, TypeScript, Vite, Web Speech API, Fetch
- **Backend**: Node.js, Express, TypeScript, Google APIs (Calendar, Gmail), Vertex AI (Gemini), Zod, dotenv
- **Deployment**: Backend → Docker / Google Cloud Run; Frontend → static build

## Prerequisites

- Node.js 18+
- Google Cloud project with Vertex AI and Google APIs (Calendar, Gmail) enabled
- Google OAuth 2.0 credentials and a refresh token for Calendar + Gmail

## Setup

1. **Clone** (or navigate to) this repo.

2. **Backend**
   - `cd backend`
   - `npm install`
   - Create `backend/.env` with required variables (see [Environment variables](#environment-variables)).
   - Obtain a Google OAuth refresh token (e.g. [OAuth 2.0 Playground](https://developers.google.com/oauthplayground/)) with Calendar and Gmail scopes; set `GOOGLE_REFRESH_TOKEN`.

3. **Frontend**
   - `cd frontend`
   - `npm install`
   - For production: set `VITE_API_URL` in `frontend/.env` or at build time to your backend URL.

## Environment variables

### Backend (`backend/.env`)

| Variable | Description |
|----------|-------------|
| `PORT` | Server port (default `8080`) |
| `GOOGLE_CLIENT_ID` | OAuth 2.0 client ID |
| `GOOGLE_CLIENT_SECRET` | OAuth 2.0 client secret |
| `GOOGLE_REFRESH_TOKEN` | OAuth refresh token (Calendar + Gmail) |
| `GOOGLE_CLOUD_PROJECT` | GCP project ID (Vertex AI) |
| `VERTEX_AI_LOCATION` | Vertex AI region (e.g. `us-central1`) |
| `GOOGLE_APPLICATION_CREDENTIALS` | (Optional) Path to service account JSON for Vertex AI |

### Frontend

| Variable | Description |
|----------|-------------|
| `VITE_API_URL` | Backend base URL (for production build). Empty in dev uses proxy. |

## Run locally

1. **Backend**: `cd backend && npm run dev`
2. **Frontend**: `cd frontend && npm run dev`
3. Open the frontend URL (e.g. http://localhost:5173). Click "Start Recording", speak a command, then "Stop Recording" and "Send".

## Deployment

- **Backend**: Build Docker image from `backend/Dockerfile`, push to Google Artifact Registry (or similar), deploy to Cloud Run. Set all env vars (or use Secret Manager); do not put secrets in the Dockerfile.
- **Frontend**: Run `npm run build` in `frontend/`, then serve the `frontend/dist/` directory (e.g. Cloud Storage + Load Balancer, or any static host). Set `VITE_API_URL` to the backend URL when building.

## Project structure

- `backend/` – Express API, intent service, Vertex AI, Calendar/Gmail integrations
- `frontend/` – React app, Web Speech API, API client

See `backend/README.md` and `frontend/README.md` for more detail.

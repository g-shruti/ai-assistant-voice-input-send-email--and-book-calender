# Voice Assistant Backend

Node.js + Express backend for the AI voice assistant. Handles intent extraction via Vertex AI Gemini and executes Google Calendar / Gmail actions.

## Setup

1. **Prerequisites**: Node.js 18+, Google Cloud project with Vertex AI and Google APIs (Calendar, Gmail) enabled.

2. **Install**:
   ```bash
   npm install
   ```

3. **Environment**: Create `.env` in this directory. See [Environment variables](#environment-variables) below.

4. **Google OAuth refresh token**: Use [Google OAuth 2.0 Playground](https://developers.google.com/oauthplayground/) or a one-off auth script to obtain a refresh token. **Required scopes**: Calendar, Gmail, and **`https://www.googleapis.com/auth/cloud-platform`** (for Vertex AI). Set `GOOGLE_REFRESH_TOKEN` in `.env`. The same token is used for Calendar, Gmail, and Vertex AI.

5. **Vertex AI** uses the same OAuth credentials above. If you use a service account instead, set `GOOGLE_APPLICATION_CREDENTIALS` to the path of the service account JSON (with Vertex AI access). If both are set, `GOOGLE_APPLICATION_CREDENTIALS` takes precedence.

## Environment variables

| Variable | Description | Example |
|----------|-------------|---------|
| `PORT` | Server port | `8080` |
| `GOOGLE_CLIENT_ID` | OAuth 2.0 client ID | from Google Cloud Console |
| `GOOGLE_CLIENT_SECRET` | OAuth 2.0 client secret | from Google Cloud Console |
| `GOOGLE_REFRESH_TOKEN` | OAuth refresh token (Calendar + Gmail) | from OAuth flow |
| `GOOGLE_CLOUD_PROJECT` | GCP project ID (Vertex AI) | `my-project` |
| `VERTEX_AI_LOCATION` | Vertex AI region | `us-central1` |
| `GOOGLE_APPLICATION_CREDENTIALS` | Path to service account JSON (for Vertex AI). If unset, uses Application Default Credentials from `gcloud auth application-default login`. | `/path/to/key.json` |

## Run

- **Development**: `npm run dev` (uses `tsx watch`)
- **Production**: `npm run build` then `node dist/index.js`

## Deployment (Cloud Run)

Build and push the image, then deploy with env vars set (secrets via Secret Manager or env vars). Do not put secrets in the Dockerfile.

```bash
docker build -t gcr.io/PROJECT_ID/voice-assistant-backend .
docker push gcr.io/PROJECT_ID/voice-assistant-backend
# Deploy via Cloud Run with PORT=8080 and env vars configured
```

# Voice Assistant Frontend

React + TypeScript + Vite frontend for the AI voice assistant. Uses Web Speech API for voice input and displays execution status.

## Setup

1. **Prerequisites**: Node.js 18+

2. **Install**:
   ```bash
   npm install
   ```

3. **Environment**: For production build, set `VITE_API_URL` to your backend base URL (e.g. `https://your-backend.run.app`). In development, the Vite proxy forwards `/api` to `http://localhost:8080`.

## Run

- **Development**: `npm run dev` (starts Vite dev server; ensure backend is running on port 8080 for API calls)
- **Build**: `npm run build` (output in `dist/`)
- **Preview**: `npm run preview` (serve production build locally)

## Environment variables

| Variable | Description | Example |
|----------|-------------|---------|
| `VITE_API_URL` | Backend base URL (for production build) | `https://api.example.com` |

Leave empty in development to use the Vite proxy (`/api` → backend).

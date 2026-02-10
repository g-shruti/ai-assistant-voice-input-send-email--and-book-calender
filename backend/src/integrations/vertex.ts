import { VertexAI, GenerativeModel } from "@google-cloud/vertexai";
import { fileURLToPath } from "url";
import path from "path";
import fs from "fs";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const projectId = process.env.GOOGLE_CLOUD_PROJECT;
const location = process.env.VERTEX_AI_LOCATION ?? "us-central1";
const credentialsPath = process.env.GOOGLE_APPLICATION_CREDENTIALS;
const clientId = process.env.GOOGLE_CLIENT_ID;
const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
const refreshToken = process.env.GOOGLE_REFRESH_TOKEN;

const configDir = path.resolve(__dirname, "..", "..", "config");
const defaultKeyFiles = [
  path.join(configDir, "vertexai-serviceaccount.json"),
  path.join(configDir, "vetexai-serviceaccount.json"),
];

function resolveKeyFilePath(): string | null {
  if (credentialsPath && fs.existsSync(credentialsPath)) {
    return path.resolve(credentialsPath);
  }
  for (const p of defaultKeyFiles) {
    if (fs.existsSync(p)) return p;
  }
  return null;
}

let vertex: VertexAI | null = null;
let model: GenerativeModel | null = null;

function getVertex(): VertexAI {
  if (!projectId) {
    throw new Error("Missing env: GOOGLE_CLOUD_PROJECT");
  }
  if (!vertex) {
    type VertexInit = {
      project: string;
      location: string;
      googleAuthOptions?: { keyFilename: string } | { credentials: { client_id: string; client_secret: string; refresh_token: string } };
    };
    const init: VertexInit = {
      project: projectId,
      location,
    };

    const keyFilePath = resolveKeyFilePath();
    if (keyFilePath) {
      init.googleAuthOptions = { keyFilename: keyFilePath };
    } else if (clientId && clientSecret && refreshToken) {
      init.googleAuthOptions = {
        credentials: {
          client_id: clientId,
          client_secret: clientSecret,
          refresh_token: refreshToken,
        },
      };
    }

    vertex = new VertexAI(init);
  }
  return vertex;
}

function getModel(): GenerativeModel {
  const v = getVertex();
  if (!model) {
    model = v.getGenerativeModel({ model: "gemini-2.0-flash-lite" });
  }
  return model;
}

const SYSTEM_PROMPT = `You are an intent extraction engine. Output ONLY valid JSON. No markdown, no explanation, no code blocks.

Schema (strict):
{
  "action": "create_calendar_event" | "send_email",
  "calendar_event": {
    "title": "string",
    "start_time": "ISO-8601 datetime",
    "end_time": "ISO-8601 datetime",
    "attendees": ["email"]
  },
  "email": {
    "to": ["email"],
    "subject": "string",
    "body": "string"
  },
  "error": {
    "code": "missing_fields" | "invalid_datetime" | "ambiguous_request",
    "message": "string"
  }
}

Rules:
- Default timezone: Asia/Kolkata. All datetimes must be ISO 8601.
- For create_calendar_event: require title, start_time, end_time. Include calendar_event. If any required field is missing or ambiguous, set error with code "missing_fields" or "ambiguous_request" and a clear message.
- For send_email: require to, subject, body. Include email. If missing or ambiguous, set error.
- If datetime cannot be parsed or is invalid, set error with code "invalid_datetime".
- Do not guess. If the user request is unclear, set action and error with appropriate code and message.
- Output exactly one JSON object.`;

const AUTH_HELP =
  "Vertex AI authentication failed. Ensure GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, and GOOGLE_REFRESH_TOKEN are set and that the refresh token was obtained with scope https://www.googleapis.com/auth/cloud-platform. " +
  "Or set GOOGLE_APPLICATION_CREDENTIALS to a service account JSON path. Or run: gcloud auth application-default login";

export async function getIntent(transcript: string): Promise<string> {
  let m: GenerativeModel;
  try {
    m = getModel();
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    if (msg.includes("auth") || msg.includes("credential") || msg.includes("Unable to authenticate")) {
      throw new Error(AUTH_HELP);
    }
    throw err;
  }

  try {
    const result = await m.generateContent({
      contents: [
        {
          role: "user",
          parts: [{ text: SYSTEM_PROMPT }],
        },
        {
          role: "user",
          parts: [{ text: `User said: ${transcript}` }],
        },
      ],
    });

    const response = result.response;
    if (!response?.candidates?.length) {
      throw new Error("Vertex AI returned no candidates");
    }
    const part = response.candidates[0].content?.parts?.[0];
    if (!part?.text) {
      throw new Error("Vertex AI returned no text");
    }
    return part.text.trim();
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    const name = err instanceof Error ? (err as Error & { name?: string }).name : "";
    if (
      name?.includes("GoogleAuthError") ||
      msg.includes("Unable to authenticate") ||
      msg.includes("Could not load the default credentials")
    ) {
      throw new Error(AUTH_HELP);
    }
    throw err;
  }
}

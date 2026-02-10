import { google, calendar_v3, gmail_v1 } from 'googleapis';
import type { OAuth2Client } from 'google-auth-library';

const clientId = process.env.GOOGLE_CLIENT_ID;
const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
const refreshToken = process.env.GOOGLE_REFRESH_TOKEN;

let oauth2Client: OAuth2Client | null = null;
let calendarClient: calendar_v3.Calendar | null = null;
let gmailClient: gmail_v1.Gmail | null = null;

function getOAuth2Client(): OAuth2Client {
  if (!clientId || !clientSecret || !refreshToken) {
    throw new Error(
      'Missing Google OAuth env: GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, GOOGLE_REFRESH_TOKEN'
    );
  }
  if (!oauth2Client) {
    oauth2Client = new google.auth.OAuth2(clientId, clientSecret);
    oauth2Client.setCredentials({ refresh_token: refreshToken });
  }
  return oauth2Client;
}

async function ensureValidToken(): Promise<void> {
  const client = getOAuth2Client();
  const { token } = await client.getAccessToken();
  if (!token) {
    await client.refreshAccessToken();
  }
}

export async function getCalendarClient(): Promise<calendar_v3.Calendar> {
  await ensureValidToken();
  if (!calendarClient) {
    const auth = getOAuth2Client();
    calendarClient = google.calendar({ version: 'v3', auth });
  }
  return calendarClient;
}

export async function getGmailClient(): Promise<gmail_v1.Gmail> {
  await ensureValidToken();
  if (!gmailClient) {
    const auth = getOAuth2Client();
    gmailClient = google.gmail({ version: 'v1', auth });
  }
  return gmailClient;
}

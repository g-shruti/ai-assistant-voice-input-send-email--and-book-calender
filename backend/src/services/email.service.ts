import { getGmailClient } from '../integrations/googleAuth.js';
import type { EmailPayload } from '../types/intent.types.js';

function buildRfc2822Message(to: string[], subject: string, body: string): string {
  const toHeader = to.join(', ');
  const lines = [
    `To: ${toHeader}`,
    `Subject: ${subject}`,
    '',
    body,
  ];
  return lines.join('\r\n');
}

export async function send(payload: EmailPayload): Promise<{ messageId: string }> {
  const gmail = await getGmailClient();
  const rawMessage = buildRfc2822Message(
    payload.to,
    payload.subject,
    payload.body
  );
  const encoded = Buffer.from(rawMessage, 'utf-8').toString('base64url');

  const res = await gmail.users.messages.send({
    userId: 'me',
    requestBody: { raw: encoded },
  });

  const messageId = res.data.id;
  if (!messageId) {
    throw new Error('Gmail API did not return message id');
  }

  return { messageId };
}

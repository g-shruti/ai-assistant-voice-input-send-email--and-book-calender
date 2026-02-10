export interface ProcessErrorPayload {
  code: string;
  message: string;
}

export interface ProcessResult {
  success: boolean;
  data?: { eventId?: string; link?: string; messageId?: string };
  error?: ProcessErrorPayload;
}

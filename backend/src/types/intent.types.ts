export type IntentAction = 'create_calendar_event' | 'send_email';

export type ErrorCode =
  | 'missing_fields'
  | 'invalid_datetime'
  | 'ambiguous_request';

export interface CalendarEventPayload {
  title: string;
  start_time: string;
  end_time: string;
  attendees?: string[];
}

export interface EmailPayload {
  to: string[];
  subject: string;
  body: string;
}

export interface ErrorPayload {
  code: ErrorCode;
  message: string;
}

export interface Intent {
  action: IntentAction;
  calendar_event?: CalendarEventPayload;
  email?: EmailPayload;
  error?: ErrorPayload;
}

export interface ProcessSuccessResult {
  success: true;
  data: { eventId?: string; link?: string } | { messageId?: string };
}

export interface ProcessErrorResult {
  success: false;
  error: ErrorPayload;
}

export type ProcessResult = ProcessSuccessResult | ProcessErrorResult;

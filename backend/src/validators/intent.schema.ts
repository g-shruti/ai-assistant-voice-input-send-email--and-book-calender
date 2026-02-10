import { z } from 'zod';

const errorCodeSchema = z.enum([
  'missing_fields',
  'invalid_datetime',
  'ambiguous_request',
]);

export const calendarEventSchema = z.object({
  title: z.string(),
  start_time: z.string(),
  end_time: z.string(),
  attendees: z.array(z.string()).optional(),
});

export const emailSchema = z.object({
  to: z.array(z.string()),
  subject: z.string(),
  body: z.string(),
});

export const errorPayloadSchema = z.object({
  code: errorCodeSchema,
  message: z.string(),
});

export const intentSchema = z
  .object({
    action: z.enum(['create_calendar_event', 'send_email']),
    calendar_event: calendarEventSchema.optional(),
    email: emailSchema.optional(),
    error: errorPayloadSchema.optional(),
  })
  .passthrough();

export type IntentSchemaType = z.infer<typeof intentSchema>;

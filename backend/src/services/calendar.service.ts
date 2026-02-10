import { getCalendarClient } from '../integrations/googleAuth.js';
import type { CalendarEventPayload } from '../types/intent.types.js';

export async function createEvent(payload: CalendarEventPayload): Promise<{
  eventId: string;
  link: string;
}> {
  const calendar = await getCalendarClient();
  const timeZone = 'Asia/Kolkata';

  const event = {
    summary: payload.title,
    start: {
      dateTime: payload.start_time,
      timeZone,
    },
    end: {
      dateTime: payload.end_time,
      timeZone,
    },
    attendees: payload.attendees?.map((email) => ({ email })) ?? [],
  };

  const res = await calendar.events.insert({
    calendarId: 'primary',
    requestBody: event,
  });

  const eventId = res.data.id;
  const link = res.data.htmlLink;

  if (!eventId || !link) {
    throw new Error('Calendar API did not return event id or link');
  }

  return { eventId, link };
}

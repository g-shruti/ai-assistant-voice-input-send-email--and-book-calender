import { getIntent as getIntentFromVertex } from "../integrations/vertex.js";
import { intentSchema } from "../validators/intent.schema.js";
import { createEvent } from "./calendar.service.js";
import { send as sendEmail } from "./email.service.js";
import type { ProcessResult } from "../types/intent.types.js";

export async function extractAndExecute(text: string): Promise<ProcessResult> {
  const rawJson = await getIntentFromVertex(text);
  const cleanedJson = rawJson
    .replace(/```json\s*/i, "")
    .replace(/```\s*$/, "")
    .trim();

  let parsed: unknown;
  try {
    parsed = JSON.parse(cleanedJson);
  } catch (err) {
    return {
      success: false,
      error: {
        code: "ambiguous_request",
        message: "Could not parse intent from your request.",
      },
    };
  }

  const parseResult = intentSchema.safeParse(parsed);
  if (!parseResult.success) {
    return {
      success: false,
      error: {
        code: "ambiguous_request",
        message: parseResult.error.message ?? "Invalid intent format.",
      },
    };
  }

  const intent = parseResult.data;

  if (intent.error) {
    return { success: false, error: intent.error };
  }

  if (intent.action === "create_calendar_event") {
    const calendarEvent = intent.calendar_event;
    if (!calendarEvent) {
      return {
        success: false,
        error: {
          code: "missing_fields",
          message: "Calendar event details are missing.",
        },
      };
    }
    const data = await createEvent(calendarEvent);
    return { success: true, data: { eventId: data.eventId, link: data.link } };
  }

  if (intent.action === "send_email") {
    const email = intent.email;
    if (!email) {
      return {
        success: false,
        error: {
          code: "missing_fields",
          message: "Email details are missing.",
        },
      };
    }
    const data = await sendEmail(email);
    return { success: true, data: { messageId: data.messageId } };
  }

  return {
    success: false,
    error: {
      code: "ambiguous_request",
      message: "Unknown action.",
    },
  };
}

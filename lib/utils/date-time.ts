"use client";

function listCanonicalTimezones(): string[] {
  try {
    if (typeof Intl !== "undefined" && "supportedValuesOf" in Intl) {
      return Intl.supportedValuesOf("timeZone");
    }
  } catch {
    // Unsupported environment
  }
  return ["UTC"];
}

export function getBrowserTimezone(): string {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
  } catch {
    return "UTC";
  }
}

export function getSupportedTimezones(): string[] {
  try {
    const browserTimezone = getBrowserTimezone();
    const timezones = listCanonicalTimezones();

    return [
      browserTimezone,
      ...timezones.filter((timezone) => timezone !== browserTimezone),
    ];
  } catch {
    // Fall back below if listing timezones is unavailable for any reason.
  }

  return Array.from(new Set([getBrowserTimezone(), "UTC"]));
}

export function formatInTimezone(
  iso: string | Date | null | undefined,
  timezone: string | null | undefined,
  options: Intl.DateTimeFormatOptions,
): string {
  if (!iso) {
    return "TBD";
  }

  try {
    const date = iso instanceof Date ? iso : new Date(iso);
    return new Intl.DateTimeFormat(undefined, {
      ...options,
      timeZone: timezone || getBrowserTimezone(),
    }).format(date);
  } catch {
    return "TBD";
  }
}

export function formatDateTimeLocalInput(value: string | Date | null | undefined): string {
  if (!value) {
    return "";
  }

  const date = value instanceof Date ? value : new Date(value);
  const localDate = new Date(date.getTime() - date.getTimezoneOffset() * 60_000);

  return localDate.toISOString().slice(0, 16);
}

/**
 * Converts `<input type="datetime-local">` value (local wall time, no timezone suffix) to a UTC ISO string for APIs.
 */
export function dateTimeLocalValueToUtcIso(value: string): string | null {
  const trimmed = value.trim();
  if (!trimmed) {
    return null;
  }

  const ms = Date.parse(trimmed);
  if (Number.isNaN(ms)) {
    return null;
  }

  return new Date(ms).toISOString();
}

/**
 * Format a date/time string from the photo-sharing model into a user-friendly string.
 * Handles both "YYYY-MM-DD H:mm:ss" (including single-digit hours) and ISO strings.
 *
 * @param {string} dateStr Raw date/time string.
 * @returns {string} Formatted date/time string.
 */
export function formatDateTime(dateStr) {
  if (!dateStr) {
    return "";
  }

  let parsedDate;
  const match = String(dateStr)
    .trim()
    .match(/^(\d{4})-(\d{2})-(\d{2})[ T](\d{1,2}):(\d{2}):(\d{2})$/);

  if (match) {
    const [, year, month, day, hour, minute, second] = match;
    parsedDate = new Date(
      Number(year),
      Number(month) - 1,
      Number(day),
      Number(hour),
      Number(minute),
      Number(second)
    );
  } else {
    parsedDate = new Date(dateStr);
  }

  if (Number.isNaN(parsedDate.getTime())) {
    return String(dateStr);
  }

  return parsedDate.toLocaleString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default formatDateTime;

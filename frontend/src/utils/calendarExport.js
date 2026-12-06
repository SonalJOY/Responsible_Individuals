/**
 * Calendar Export & Date Formatting Utilities
 * Generates RFC 5545 .ics files and Google Calendar template URLs for NGO events.
 */

export const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

export const WEEKDAY_NAMES = [
  'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday',
];

function pad2(value) {
  return String(value).padStart(2, '0');
}

export function getDayOfWeek(year, monthIndex, day) {
  const dateObj = new Date(year, monthIndex, day);
  return WEEKDAY_NAMES[dateObj.getDay()] || '';
}

export function formatFullDate(year, monthIndex, day) {
  const monthName = MONTH_NAMES[monthIndex] || '';
  return `${monthName} ${day}, ${year}`;
}

function parseClockToken(token) {
  const match = String(token || '').trim().match(/^(\d{1,2}):(\d{2})\s*(AM|PM)?$/i);
  if (!match) return null;
  let hours = parseInt(match[1], 10);
  const minutes = parseInt(match[2], 10);
  const meridiem = match[3] ? match[3].toUpperCase() : null;
  if (meridiem === 'PM' && hours < 12) hours += 12;
  if (meridiem === 'AM' && hours === 12) hours = 0;
  return { hours, minutes };
}

export function resolveEventTimes(event) {
  if (event.startTime24 && event.endTime24) {
    const start = parseClockToken(event.startTime24);
    const end = parseClockToken(event.endTime24);
    if (start && end) return { start, end };
  }

  const parts = String(event.time || '').split(/–|-|to/i);
  const start = parseClockToken(parts[0]) || { hours: 9, minutes: 0 };
  const end = parseClockToken(parts[1]) || { hours: Math.min(start.hours + 2, 23), minutes: start.minutes };
  return { start, end };
}

function formatCalendarStamp(year, monthIndex, day, hours, minutes) {
  return `${year}${pad2(monthIndex + 1)}${pad2(day)}T${pad2(hours)}${pad2(minutes)}00`;
}

function escapeICSText(value) {
  return String(value || '')
    .replace(/\\/g, '\\\\')
    .replace(/\r?\n/g, '\\n')
    .replace(/,/g, '\\,')
    .replace(/;/g, '\\;');
}

export function buildEventDescriptionWithPOC(event) {
  const lines = [event.description || ''];
  if (event.poc) {
    const pocParts = [
      event.poc.name,
      event.poc.phone,
      event.poc.email,
    ].filter(Boolean);
    if (pocParts.length > 0) {
      lines.push(`Point of Contact: ${pocParts.join(' | ')}`);
    }
  }
  return lines.filter(Boolean).join('\n\n');
}

export function buildEventLocation(event) {
  return [event.venue, event.address || event.city].filter(Boolean).join(', ');
}

export function generateEventICS(event) {
  const { start, end } = resolveEventTimes(event);
  const dtStart = formatCalendarStamp(event.year, event.month, event.day, start.hours, start.minutes);
  const dtEnd = formatCalendarStamp(event.year, event.month, event.day, end.hours, end.minutes);
  const now = new Date();
  const dtStamp = `${now.getUTCFullYear()}${pad2(now.getUTCMonth() + 1)}${pad2(now.getUTCDate())}T${pad2(now.getUTCHours())}${pad2(now.getUTCMinutes())}${pad2(now.getUTCSeconds())}Z`;
  const uid = `${event.slug || event.id || 'ri-event'}@responsibleindividuals.org`;
  const summary = escapeICSText(event.title);
  const description = escapeICSText(buildEventDescriptionWithPOC(event));
  const location = escapeICSText(buildEventLocation(event));

  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Responsible Individuals NGO//Events Calendar//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:${uid}`,
    `DTSTAMP:${dtStamp}`,
    `DTSTART;TZID=Asia/Kolkata:${dtStart}`,
    `DTEND;TZID=Asia/Kolkata:${dtEnd}`,
    `SUMMARY:${summary}`,
    `DESCRIPTION:${description}`,
    `LOCATION:${location}`,
    'END:VEVENT',
    'END:VCALENDAR',
    '',
  ].join('\r\n');
}

export function downloadEventICS(event) {
  const icsContent = generateEventICS(event);
  const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${event.slug || event.id || 'event'}.ics`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function buildGoogleCalendarUrl(event) {
  const { start, end } = resolveEventTimes(event);
  const dtStart = formatCalendarStamp(event.year, event.month, event.day, start.hours, start.minutes);
  const dtEnd = formatCalendarStamp(event.year, event.month, event.day, end.hours, end.minutes);

  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: event.title || 'Responsible Individuals Event',
    dates: `${dtStart}/${dtEnd}`,
    ctz: 'Asia/Kolkata',
    details: buildEventDescriptionWithPOC(event),
    location: buildEventLocation(event),
  });

  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

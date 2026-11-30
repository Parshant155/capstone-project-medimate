// All dates are handled as "YYYY-MM-DD" strings in the configured timezone (default IST)
const TZ = process.env.TZ_NAME || 'Asia/Kolkata';
const OFFSET = process.env.TZ_OFFSET || '+05:30';

export const dateStr = (d = new Date()) => d.toLocaleDateString('en-CA', { timeZone: TZ });

export const addDays = (str, n) => {
  const d = new Date(`${str}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
};

export const daysBetween = (a, b) =>
  Math.round((new Date(`${b}T00:00:00Z`) - new Date(`${a}T00:00:00Z`)) / 86400000);

export const toDate = (str, time) => new Date(`${str}T${time}:00${OFFSET}`);

import Medicine from '../models/Medicine.js';
import Dose from '../models/Dose.js';
import { addDays, toDate } from '../utils/dates.js';

// Lazily generates Dose documents for a member on a given date (idempotent thanks to the unique index)
export async function ensureDoses(memberId, date) {
  const meds = await Medicine.find({ member: memberId, active: true });
  const ops = [];
  for (const m of meds) {
    const lastDay = addDays(m.startDate, m.durationDays - 1);
    if (date < m.startDate || date > lastDay) continue;
    for (const time of m.times) {
      ops.push({
        updateOne: {
          filter: { medicine: m._id, date, time },
          update: { $setOnInsert: { member: memberId, scheduledAt: toDate(date, time), taken: false } },
          upsert: true,
        },
      });
    }
  }
  if (ops.length) await Dose.bulkWrite(ops, { ordered: false });
}

export async function getSchedule(memberId, date) {
  await ensureDoses(memberId, date);
  return Dose.find({ member: memberId, date })
    .populate('medicine', 'name dosage stock')
    .sort('time')
    .lean();
}

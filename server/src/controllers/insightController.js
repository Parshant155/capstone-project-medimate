import mongoose from 'mongoose';
import Medicine from '../models/Medicine.js';
import Dose from '../models/Dose.js';
import { asyncHandler } from '../utils/ApiError.js';
import { requireMember, listAccessibleMembers } from '../utils/access.js';
import { dateStr, addDays, daysBetween } from '../utils/dates.js';
import { ensureDoses } from '../services/doseService.js';

const REFILL_DAYS = Number(process.env.REFILL_DAYS) || 3;

// "Refill needed in N days" list
export const refillList = asyncHandler(async (req, res) => {
  await requireMember(req.user, req.query.member, 'read');
  const today = dateStr();
  const meds = await Medicine.find({ member: req.query.member, active: true });

  const list = meds
    .map((m) => {
      const perDay = m.times.length;
      const lastDay = addDays(m.startDate, m.durationDays - 1);
      const remainingDays = today < m.startDate ? m.durationDays : Math.max(0, daysBetween(today, lastDay) + 1);
      const daysLeft = Math.floor(m.stock / perDay);
      const stillNeeded = remainingDays * perDay;
      return { m, daysLeft, needsRefill: m.stock < stillNeeded && daysLeft <= REFILL_DAYS };
    })
    .filter((x) => x.needsRefill)
    .sort((a, b) => a.daysLeft - b.daysLeft)
    .map(({ m, daysLeft }) => ({
      _id: m._id,
      name: m.name,
      stock: m.stock,
      daysLeft,
      message: daysLeft === 0 ? 'Out of stock – refill now' : `Refill needed in ${daysLeft} day${daysLeft > 1 ? 's' : ''}`,
    }));
  res.json(list);
});

// Weekly adherence % per member (MongoDB aggregation pipeline)
export const weeklyAdherence = asyncHandler(async (req, res) => {
  const members = await listAccessibleMembers(req.user);
  if (!members.length) return res.json([]);
  const today = dateStr();
  const from = addDays(today, -6);

  // Make sure missed days exist as Dose docs so they count against adherence
  for (const m of members) {
    for (let i = 0; i < 7; i++) await ensureDoses(m._id, addDays(from, i));
  }

  const rows = await Dose.aggregate([
    {
      $match: {
        member: { $in: members.map((m) => new mongoose.Types.ObjectId(m._id)) },
        date: { $gte: from, $lte: today },
        scheduledAt: { $lte: new Date() }, // only doses that were already due
      },
    },
    { $group: { _id: '$member', total: { $sum: 1 }, taken: { $sum: { $cond: ['$taken', 1, 0] } } } },
    {
      $project: {
        total: 1,
        taken: 1,
        percentage: { $round: [{ $multiply: [{ $divide: ['$taken', '$total'] }, 100] }, 0] },
      },
    },
  ]);

  const byId = Object.fromEntries(rows.map((r) => [String(r._id), r]));
  res.json(
    members.map((m) => ({
      memberId: m._id,
      name: m.name,
      total: byId[String(m._id)]?.total || 0,
      taken: byId[String(m._id)]?.taken || 0,
      percentage: byId[String(m._id)]?.percentage ?? null,
    }))
  );
});

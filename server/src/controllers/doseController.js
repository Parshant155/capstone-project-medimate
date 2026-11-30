import Dose from '../models/Dose.js';
import Medicine from '../models/Medicine.js';
import { ApiError, asyncHandler } from '../utils/ApiError.js';
import { requireMember } from '../utils/access.js';
import { dateStr } from '../utils/dates.js';
import { getSchedule } from '../services/doseService.js';

export const todaySchedule = asyncHandler(async (req, res) => {
  await requireMember(req.user, req.query.member, 'read');
  res.json(await getSchedule(req.query.member, dateStr()));
});

// Mark taken + reduce stock (the "unique twist")
export const takeDose = asyncHandler(async (req, res) => {
  const dose = await Dose.findById(req.params.id);
  if (!dose) throw new ApiError(404, 'Dose not found');
  await requireMember(req.user, dose.member, 'write');

  // Atomic: only flips if still untaken, so double-clicks never reduce stock twice
  const updated = await Dose.findOneAndUpdate(
    { _id: dose._id, taken: false },
    { taken: true, takenAt: new Date() },
    { new: true }
  );
  if (!updated) throw new ApiError(409, 'Dose already marked as taken');

  await Medicine.updateOne({ _id: dose.medicine }, [
    { $set: { stock: { $max: [0, { $subtract: ['$stock', 1] }] } } },
  ]);
  const med = await Medicine.findById(dose.medicine).select('name stock');
  res.json({ dose: updated, medicine: med });
});

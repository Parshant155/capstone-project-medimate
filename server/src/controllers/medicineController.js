import Medicine from '../models/Medicine.js';
import { ApiError, asyncHandler } from '../utils/ApiError.js';
import { requireMember } from '../utils/access.js';
import { dateStr } from '../utils/dates.js';

const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;
const DATE = /^\d{4}-\d{2}-\d{2}$/;

export const createMedicine = asyncHandler(async (req, res) => {
  const { member, name, dosage, times, durationDays, startDate, stock } = req.body;
  await requireMember(req.user, member, 'write');
  if (!name?.trim()) throw new ApiError(400, 'Medicine name is required');
  if (!Array.isArray(times) || !times.length || !times.every((t) => TIME.test(t))) {
    throw new ApiError(400, 'Dose times must be a list of HH:mm values');
  }
  const days = Number(durationDays);
  const qty = Number(stock);
  if (!Number.isInteger(days) || days < 1) throw new ApiError(400, 'Duration must be at least 1 day');
  if (!Number.isFinite(qty) || qty < 0) throw new ApiError(400, 'Stock must be 0 or more');
  if (startDate && !DATE.test(startDate)) throw new ApiError(400, 'Start date must be YYYY-MM-DD');

  const med = await Medicine.create({
    member,
    name: name.trim(),
    dosage: dosage?.trim(),
    times: [...new Set(times)].sort(),
    durationDays: days,
    startDate: startDate || dateStr(),
    stock: qty,
    addedBy: req.user._id,
  });
  res.status(201).json(med);
});

export const listMedicines = asyncHandler(async (req, res) => {
  await requireMember(req.user, req.query.member, 'read');
  res.json(await Medicine.find({ member: req.query.member, active: true }).sort('name'));
});

async function loadMedicine(req) {
  const med = await Medicine.findById(req.params.id);
  if (!med || !med.active) throw new ApiError(404, 'Medicine not found');
  await requireMember(req.user, med.member, 'write');
  return med;
}

export const refillMedicine = asyncHandler(async (req, res) => {
  const med = await loadMedicine(req);
  const qty = Number(req.body.quantity);
  if (!Number.isInteger(qty) || qty < 1) throw new ApiError(400, 'Quantity must be a positive number');
  med.stock += qty;
  await med.save();
  res.json(med);
});

// Soft delete so past adherence history is preserved
export const removeMedicine = asyncHandler(async (req, res) => {
  const med = await loadMedicine(req);
  med.active = false;
  await med.save();
  res.json({ message: 'Medicine removed' });
});

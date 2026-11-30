import { asyncHandler } from '../utils/ApiError.js';
import { requireMember, listAccessibleMembers } from '../utils/access.js';
import { dateStr } from '../utils/dates.js';
import { getSchedule } from '../services/doseService.js';

export const myPatients = asyncHandler(async (req, res) => {
  res.json(await listAccessibleMembers(req.user));
});

// Read-only: no route exists for caregivers to mark doses or edit medicines
export const patientSchedule = asyncHandler(async (req, res) => {
  await requireMember(req.user, req.params.id, 'read');
  res.json(await getSchedule(req.params.id, dateStr()));
});

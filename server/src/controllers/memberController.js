import User from '../models/User.js';
import { ApiError, asyncHandler } from '../utils/ApiError.js';
import { requireMember, listAccessibleMembers } from '../utils/access.js';

export const listMembers = asyncHandler(async (req, res) => {
  const members = await listAccessibleMembers(req.user).populate('caregivers', 'name email');
  res.json(members);
});

export const addMember = asyncHandler(async (req, res) => {
  const { name, age, relation } = req.body;
  if (!name?.trim()) throw new ApiError(400, 'Member name is required');
  const member = await User.create({ name, age, relation, role: 'patient', createdBy: req.user._id });
  res.status(201).json(member);
});

export const addCaregiver = asyncHandler(async (req, res) => {
  const member = await requireMember(req.user, req.params.id, 'write');
  const caregiver = await User.findOne({ email: req.body.email?.toLowerCase(), role: 'caregiver' });
  if (!caregiver) throw new ApiError(404, 'No caregiver account found with that email');
  await User.updateOne({ _id: member._id }, { $addToSet: { caregivers: caregiver._id } });
  res.json({ message: `${caregiver.name} can now view ${member.name}'s schedule (read-only)` });
});

export const removeCaregiver = asyncHandler(async (req, res) => {
  const member = await requireMember(req.user, req.params.id, 'write');
  await User.updateOne({ _id: member._id }, { $pull: { caregivers: req.params.caregiverId } });
  res.json({ message: 'Caregiver removed' });
});

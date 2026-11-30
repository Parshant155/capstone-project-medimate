import mongoose from 'mongoose';
import User from '../models/User.js';
import { ApiError } from './ApiError.js';

const same = (a, b) => a && b && String(a) === String(b);

// WRITE: admin, the member themself, or the person who created the member. Caregivers never write.
export const canWrite = (user, member) => {
  if (user.role === 'caregiver') return false;
  return user.role === 'admin' || same(member._id, user._id) || same(member.createdBy, user._id);
};

// READ: anyone who can write + caregivers linked to that member
export const canRead = (user, member) =>
  canWrite(user, member) || (member.caregivers || []).some((c) => same(c._id || c, user._id));

export async function requireMember(user, id, mode = 'read') {
  if (!mongoose.isValidObjectId(id)) throw new ApiError(400, 'Valid member id is required');
  const member = await User.findById(id);
  if (!member || member.role !== 'patient') throw new ApiError(404, 'Member not found');
  const ok = mode === 'write' ? canWrite(user, member) : canRead(user, member);
  if (!ok) throw new ApiError(403, mode === 'write' ? 'You have read-only access' : 'Not allowed for this member');
  return member;
}

export function listAccessibleMembers(user) {
  let filter;
  if (user.role === 'admin') filter = { role: 'patient' };
  else if (user.role === 'caregiver') filter = { role: 'patient', caregivers: user._id };
  else filter = { role: 'patient', $or: [{ _id: user._id }, { createdBy: user._id }] };
  return User.find(filter).select('name email age relation caregivers createdBy');
}

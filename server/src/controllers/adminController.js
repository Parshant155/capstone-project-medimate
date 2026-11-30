import User from '../models/User.js';
import Medicine from '../models/Medicine.js';
import Dose from '../models/Dose.js';
import { ApiError, asyncHandler } from '../utils/ApiError.js';
import { dateStr } from '../utils/dates.js';

export const listUsers = asyncHandler(async (req, res) => {
  res.json(await User.find().sort('-createdAt').limit(200));
});

export const stats = asyncHandler(async (req, res) => {
  const [roles, medicines, todayDoses] = await Promise.all([
    User.aggregate([{ $group: { _id: '$role', count: { $sum: 1 } } }]),
    Medicine.countDocuments({ active: true }),
    Dose.aggregate([
      { $match: { date: dateStr() } },
      { $group: { _id: null, total: { $sum: 1 }, taken: { $sum: { $cond: ['$taken', 1, 0] } } } },
    ]),
  ]);
  res.json({
    users: Object.fromEntries(roles.map((r) => [r._id, r.count])),
    activeMedicines: medicines,
    todayDoses: todayDoses[0] || { total: 0, taken: 0 },
  });
});

export const deleteUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) throw new ApiError(404, 'User not found');
  if (user.role === 'admin') throw new ApiError(400, 'Admin accounts cannot be deleted here');
  await Promise.all([
    Dose.deleteMany({ member: user._id }),
    Medicine.deleteMany({ member: user._id }),
    User.updateMany({}, { $pull: { caregivers: user._id } }),
  ]);
  await user.deleteOne();
  res.json({ message: 'User and related data deleted' });
});

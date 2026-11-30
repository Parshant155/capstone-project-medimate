import mongoose from 'mongoose';

const medicineSchema = new mongoose.Schema(
  {
    member: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    name: { type: String, required: true, trim: true },
    dosage: { type: String, trim: true },
    times: { type: [String], required: true }, // ["08:00", "20:00"]
    durationDays: { type: Number, required: true, min: 1 },
    startDate: { type: String, required: true }, // YYYY-MM-DD
    stock: { type: Number, required: true, min: 0 },
    active: { type: Boolean, default: true },
    addedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

export default mongoose.model('Medicine', medicineSchema);

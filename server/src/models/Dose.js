import mongoose from 'mongoose';

const doseSchema = new mongoose.Schema(
  {
    medicine: { type: mongoose.Schema.Types.ObjectId, ref: 'Medicine', required: true },
    member: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    date: { type: String, required: true }, // YYYY-MM-DD
    time: { type: String, required: true }, // HH:mm
    scheduledAt: { type: Date, required: true },
    taken: { type: Boolean, default: false },
    takenAt: Date,
  },
  { timestamps: true }
);

// One dose per medicine per time slot per day (makes lazy generation idempotent)
doseSchema.index({ medicine: 1, date: 1, time: 1 }, { unique: true });
doseSchema.index({ member: 1, date: 1 });

export default mongoose.model('Dose', doseSchema);

import mongoose from 'mongoose';
import bcrypt from 'bcrypt';

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    // Managed family members (e.g. grandmother) have no login, so email/password are optional
    email: { type: String, lowercase: true, trim: true, unique: true, sparse: true },
    password: { type: String, select: false },
    role: { type: String, enum: ['patient', 'caregiver', 'admin'], default: 'patient' },
    age: Number,
    relation: { type: String, trim: true },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    caregivers: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    refreshTokens: { type: [String], select: false, default: [] },
  },
  { timestamps: true }
);

userSchema.pre('save', async function (next) {
  if (this.isModified('password') && this.password) {
    this.password = await bcrypt.hash(this.password, 10);
  }
  next();
});

userSchema.methods.comparePassword = function (plain) {
  return bcrypt.compare(plain, this.password);
};

userSchema.set('toJSON', {
  transform: (doc, ret) => {
    delete ret.password;
    delete ret.refreshTokens;
    return ret;
  },
});

export default mongoose.model('User', userSchema);

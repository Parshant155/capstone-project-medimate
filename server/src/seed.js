import 'dotenv/config';
import mongoose from 'mongoose';
import User from './models/User.js';
import Medicine from './models/Medicine.js';
import Dose from './models/Dose.js';
import { dateStr, addDays } from './utils/dates.js';

await mongoose.connect(process.env.MONGO_URI);
await Promise.all([User.deleteMany({}), Medicine.deleteMany({}), Dose.deleteMany({})]);

await User.create({ name: 'Admin', email: 'admin@medimate.com', password: 'Admin@123', role: 'admin' });
const patient = await User.create({ name: 'Rohit Sharma', email: 'patient@medimate.com', password: 'Patient@123', role: 'patient', age: 35 });
const caregiver = await User.create({ name: 'Anita Sharma', email: 'caregiver@medimate.com', password: 'Care@123', role: 'caregiver' });
const dadi = await User.create({ name: 'Dadi Ji', age: 72, relation: 'Grandmother', role: 'patient', createdBy: patient._id, caregivers: [caregiver._id] });
await User.updateOne({ _id: patient._id }, { caregivers: [caregiver._id] });

const today = dateStr();
await Medicine.create([
  { member: dadi._id, name: 'Metformin', dosage: '500 mg', times: ['08:00', '20:00'], durationDays: 30, startDate: addDays(today, -5), stock: 5, addedBy: patient._id },
  { member: dadi._id, name: 'Amlodipine', dosage: '5 mg', times: ['09:00'], durationDays: 60, startDate: addDays(today, -5), stock: 40, addedBy: patient._id },
  { member: dadi._id, name: 'Calcium + D3', dosage: '1 tablet', times: ['14:00'], durationDays: 90, startDate: addDays(today, -5), stock: 3, addedBy: patient._id },
]);

console.log('Seeded. Logins:\n admin@medimate.com / Admin@123\n patient@medimate.com / Patient@123\n caregiver@medimate.com / Care@123');
await mongoose.disconnect();

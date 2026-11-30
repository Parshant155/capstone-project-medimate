import { Router } from 'express';
import { protect, authorize } from '../middleware/auth.js';
import * as auth from '../controllers/authController.js';
import * as members from '../controllers/memberController.js';
import * as meds from '../controllers/medicineController.js';
import * as doses from '../controllers/doseController.js';
import * as insights from '../controllers/insightController.js';
import * as caregiver from '../controllers/caregiverController.js';
import * as admin from '../controllers/adminController.js';

const r = Router();

// Auth
r.post('/auth/register', auth.register);
r.post('/auth/login', auth.login);
r.post('/auth/refresh', auth.refresh);
r.post('/auth/logout', protect, auth.logout);
r.get('/auth/me', protect, auth.me);

// Family members (patients manage; caregivers are read-only so blocked from writes)
r.get('/members', protect, authorize('patient', 'admin'), members.listMembers);
r.post('/members', protect, authorize('patient'), members.addMember);
r.post('/members/:id/caregivers', protect, authorize('patient'), members.addCaregiver);
r.delete('/members/:id/caregivers/:caregiverId', protect, authorize('patient'), members.removeCaregiver);

// Medicines (reads allowed to caregivers via requireMember('read'); writes are blocked there)
r.get('/medicines', protect, meds.listMedicines);
r.post('/medicines', protect, authorize('patient', 'admin'), meds.createMedicine);
r.patch('/medicines/:id/refill', protect, authorize('patient', 'admin'), meds.refillMedicine);
r.delete('/medicines/:id', protect, authorize('patient', 'admin'), meds.removeMedicine);

// Doses
r.get('/doses/today', protect, doses.todaySchedule);
r.post('/doses/:id/take', protect, authorize('patient', 'admin'), doses.takeDose);

// Insights (twist)
r.get('/insights/refill', protect, insights.refillList);
r.get('/insights/adherence', protect, insights.weeklyAdherence);

// Caregiver read-only view
r.get('/caregiver/patients', protect, authorize('caregiver'), caregiver.myPatients);
r.get('/caregiver/patients/:id/schedule', protect, authorize('caregiver'), caregiver.patientSchedule);

// Admin (RBAC middleware on every admin route)
r.use('/admin', protect, authorize('admin'));
r.get('/admin/stats', admin.stats);
r.get('/admin/users', admin.listUsers);
r.delete('/admin/users/:id', admin.deleteUser);

export default r;

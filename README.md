# 💊 MediMate – Family Medicine Reminder

Families track medicines for elderly members, mark doses as taken, and know when stock is running out.

**Stack:** MongoDB + Express + React (Vite) · JWT (access + refresh) · bcrypt · RBAC

## Run locally
Needs Node 18+ and MongoDB running locally (or an Atlas URI).

```bash
# 1) Backend
cd server
pm install
cp .env.nexample .env        # edit secrets / MONGO_URI if needed
npm run seed                # optional: demo users + medicines
npm run dev                 # http://localhost:5000

# 2) Frontend (new terminal)
cd client
npm install
npm run dev                 # http://localhost:5173
```

**Demo logins (after `npm run seed`)**
| Role | Email | Password |
|---|---|---|
| Admin | admin@medimate.com | Admin@123 |
| Patient | patient@medimate.com | Patient@123 |
| Caregiver | caregiver@medimate.com | Care@123 |

## Features
- Register / login with JWT access (15 min) + refresh (7 days, rotated, stored hashed); passwords hashed with bcrypt
- Roles: **patient**, **caregiver**, **admin** – `authorize()` RBAC middleware (all `/api/admin/*` routes are admin-only)
- Add family members (managed profiles) and their medicines: dose times, duration, stock
- Today's schedule; mark each dose as taken
- Caregiver (relative) gets a **read-only** view of linked patients' schedule
- **Unique twist:**
  - Marking a dose taken reduces stock atomically → "Refill needed in N days" list
  - Weekly adherence % per member via MongoDB aggregation (`$match → $group → $project`)

## Collections
- **User** – name, email, password, role, age, relation, createdBy, caregivers[], refreshTokens[]
- **Medicine** – member, name, dosage, times[], durationDays, startDate, stock, active
- **Dose** – medicine, member, date, time, scheduledAt, taken, takenAt (unique index: medicine+date+time)

## API
| Method | Route | Access |
|---|---|---|
| POST | /api/auth/register, /login, /refresh | public |
| POST | /api/auth/logout · GET /api/auth/me | logged in |
| GET/POST | /api/members | patient |
| POST/DELETE | /api/members/:id/caregivers | patient |
| GET | /api/medicines?member= | owner / linked caregiver |
| POST | /api/medicines · PATCH /:id/refill · DELETE /:id | patient |
| GET | /api/doses/today?member= | owner / linked caregiver |
| POST | /api/doses/:id/take | patient (write access) |
| GET | /api/insights/refill?member= · /insights/adherence | logged in |
| GET | /api/caregiver/patients · /caregiver/patients/:id/schedule | caregiver |
| GET/DELETE | /api/admin/stats, /users, /users/:id | admin |

## Design notes (viva points)
- **Lazy dose generation:** Dose docs are created on demand with `bulkWrite` upserts; the unique index makes it idempotent.
- **No double stock reduction:** `findOneAndUpdate({taken:false})` is atomic, so a double-click returns 409.
- **Object-level access:** `canWrite` / `canRead` in `utils/access.js` – caregivers can never write.
- **Soft delete** of medicines keeps past adherence history.
- **Silent token refresh:** the frontend `api.js` retries a 401 after refreshing tokens.

## Structure
```
server/src  config/ models/ middleware/ controllers/ services/ routes/ utils/ seed.js
client/src  api.js context/ components/ pages/
```

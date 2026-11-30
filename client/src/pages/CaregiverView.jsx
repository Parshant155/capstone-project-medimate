import { useEffect, useState } from 'react';
import { api } from '../api.js';
import useMembers from '../components/useMembers.js';
import MemberPicker from '../components/MemberPicker.jsx';
import Schedule from '../components/Schedule.jsx';
import RefillList from '../components/RefillList.jsx';
import MedicineList from '../components/MedicineList.jsx';

export default function CaregiverView() {
  const { members, selected, setSelected, loading } = useMembers(true);
  const [meds, setMeds] = useState([]);

  useEffect(() => {
    if (selected) api(`/medicines?member=${selected}`).then(setMeds).catch(() => setMeds([]));
  }, [selected]);

  if (loading) return <p className="muted">Loading…</p>;

  return (
    <>
      <div className="row between wrap">
        <h1>Patients I care for</h1>
        <MemberPicker members={members} value={selected} onChange={setSelected} label="Patient" />
      </div>
      {!members.length ? (
        <p className="card">No patient has linked you yet. Ask them to add your email under <strong>Family → Link caregiver</strong>.</p>
      ) : (
        <>
          <div className="two-col">
            <Schedule memberId={selected} readOnly />
            <RefillList memberId={selected} />
          </div>
          <section className="card">
            <h2>Medicines</h2>
            <MedicineList medicines={meds} />
          </section>
        </>
      )}
    </>
  );
}

import { useState } from 'react';
import { Link } from 'react-router-dom';
import useMembers from '../components/useMembers.js';
import MemberPicker from '../components/MemberPicker.jsx';
import Schedule from '../components/Schedule.jsx';
import RefillList from '../components/RefillList.jsx';
import AdherenceCards from '../components/AdherenceCards.jsx';

export default function Dashboard() {
  const { members, selected, setSelected, loading } = useMembers();
  const [refreshKey, setRefreshKey] = useState(0);
  const bump = () => setRefreshKey((k) => k + 1);

  if (loading) return <p className="muted">Loading…</p>;

  return (
    <>
      <div className="row between wrap">
        <h1>Today</h1>
        <MemberPicker members={members} value={selected} onChange={setSelected} />
      </div>
      {!members.length ? (
        <p className="card">No family members yet. <Link to="/members">Add one</Link> and then add their medicines.</p>
      ) : (
        <>
          <AdherenceCards refreshKey={refreshKey} />
          <div className="two-col">
            <Schedule memberId={selected} onChange={bump} />
            <RefillList memberId={selected} refreshKey={refreshKey} />
          </div>
        </>
      )}
    </>
  );
}

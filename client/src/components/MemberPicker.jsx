export default function MemberPicker({ members, value, onChange, label = 'Family member' }) {
  if (!members.length) return null;
  return (
    <label className="picker">
      <span>{label}</span>
      <select value={value || ''} onChange={(e) => onChange(e.target.value)}>
        {members.map((m) => (
          <option key={m._id} value={m._id}>
            {m.name}{m.relation ? ` (${m.relation})` : ''}
          </option>
        ))}
      </select>
    </label>
  );
}

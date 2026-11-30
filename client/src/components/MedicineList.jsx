export default function MedicineList({ medicines, onRefill, onRemove }) {
  if (!medicines.length) return <p className="muted">No medicines added yet.</p>;
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr><th>Medicine</th><th>Dose times</th><th>Course</th><th>Stock</th>{onRemove && <th></th>}</tr>
        </thead>
        <tbody>
          {medicines.map((m) => (
            <tr key={m._id}>
              <td><strong>{m.name}</strong><div className="muted">{m.dosage}</div></td>
              <td>{m.times.join(', ')}</td>
              <td>{m.durationDays} days from {m.startDate}</td>
              <td><span className={`badge ${m.stock <= m.times.length * 3 ? 'warn' : 'ok'}`}>{m.stock}</span></td>
              {onRemove && (
                <td className="actions">
                  <button className="btn small" onClick={() => onRefill(m)}>+ Refill</button>
                  <button className="btn small danger" onClick={() => onRemove(m)}>Remove</button>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

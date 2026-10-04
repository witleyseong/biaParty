const FOOD_GROUPS = [
  { key: 'sandwich', label: 'Sandwiches' },
  { key: 'bread', label: 'Bread' },
  { key: 'crisps', label: 'Crisps' },
];

// Hidden on screen; shown only when printing (see "Print report" in components.css).
export default function PrintReport({ report }) {
  const generatedAt = new Date().toLocaleString('en-GB', { dateStyle: 'long', timeStyle: 'short' });
  const hasFood = report.rows.some((row) => row.status === 'attending');

  return (
    <div className="print-report">
      <h1>Bea Party — Guest Report</h1>
      <p className="print-meta">
        {report.scopeLabel} · {report.rows.length} {report.rows.length === 1 ? 'guest' : 'guests'} · Generated {generatedAt}
      </p>

      <div className="print-stats">
        <div><strong>{report.stats.total}</strong> Total Invitations</div>
        <div><strong>{report.stats.attending}</strong> Attending</div>
        <div><strong>{report.stats.notAttending}</strong> Not Attending</div>
        <div><strong>{report.stats.awaiting}</strong> Awaiting Response</div>
      </div>

      <h2>Guests</h2>
      {report.rows.length === 0 ? (
        <p>No guests in this report.</p>
      ) : (
        <table>
          <thead>
            <tr>
              <th>#</th>
              <th>Child</th>
              <th>Parent / Guardian</th>
              <th>Status</th>
              <th>Sandwich</th>
              <th>Bread</th>
              <th>Crisps</th>
              <th>Allergies</th>
            </tr>
          </thead>
          <tbody>
            {report.rows.map((row, index) => (
              <tr key={row.id}>
                <td>{index + 1}</td>
                <td>{row.childName}</td>
                <td>{row.parentName}</td>
                <td>{row.statusLabel}</td>
                <td>{row.sandwich || '—'}</td>
                <td>{row.bread || '—'}</td>
                <td>{row.crisps || '—'}</td>
                <td>{row.allergies || '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {hasFood && (
        <>
          <h2>Food Summary</h2>
          <div className="print-food">
            {FOOD_GROUPS.map((group) => (
              <div key={group.key}>
                <h3>{group.label}</h3>
                {Object.entries(report.food[group.key]).map(([name, count]) => (
                  <div className="print-food-row" key={name}>
                    <span>{name}</span>
                    <strong>{count}</strong>
                  </div>
                ))}
              </div>
            ))}
          </div>
        </>
      )}

      {report.allergies.length > 0 && (
        <>
          <h2>Allergies / Intolerances</h2>
          <ul className="print-allergies">
            {report.allergies.map((row) => (
              <li key={row.id}>
                <strong>{row.childName}:</strong> {row.allergies}
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}

import { useEffect, useMemo, useState } from 'react';
import { signOut } from 'firebase/auth';
import { auth } from '../lib/firebase.js';
import { subscribeInvitations, subscribeResponses, deleteInvitation } from '../lib/adminData.js';
import StatusBadge, { getStatus } from '../components/StatusBadge.jsx';
import InvitationFormModal from '../components/InvitationFormModal.jsx';
import InvitationDetailModal from '../components/InvitationDetailModal.jsx';
import PrintReport from '../components/PrintReport.jsx';
import { REPORT_SCOPES, buildReport, downloadCsv, printReport } from '../lib/report.js';

const FILTERS = [
  { key: 'all', label: 'All' },
  { key: 'awaiting', label: 'Awaiting' },
  { key: 'attending', label: 'Attending' },
  { key: 'not-attending', label: 'Not Attending' },
];

function tally(list) {
  const counts = {};
  list.forEach((value) => {
    if (!value) return;
    counts[value] = (counts[value] || 0) + 1;
  });
  return counts;
}

export default function AdminDashboard() {
  const [invitations, setInvitations] = useState([]);
  const [responses, setResponses] = useState({});
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingInvitation, setEditingInvitation] = useState(null);
  const [detailInvitation, setDetailInvitation] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [reportScope, setReportScope] = useState('all');

  useEffect(() => {
    const unsubInvitations = subscribeInvitations((items) => {
      setInvitations(items);
      setLoading(false);
    });
    const unsubResponses = subscribeResponses(setResponses);
    return () => {
      unsubInvitations();
      unsubResponses();
    };
  }, []);

  const stats = useMemo(() => {
    let attending = 0;
    let notAttending = 0;
    let awaiting = 0;
    invitations.forEach((inv) => {
      const status = getStatus(inv, responses[inv.id]);
      if (status === 'attending') attending += 1;
      else if (status === 'not-attending') notAttending += 1;
      else awaiting += 1;
    });
    return { total: invitations.length, attending, notAttending, awaiting };
  }, [invitations, responses]);

  const filteredInvitations = useMemo(() => {
    const term = search.trim().toLowerCase();
    return invitations
      .filter((inv) => {
        if (filter === 'all') return true;
        return getStatus(inv, responses[inv.id]) === filter;
      })
      .filter((inv) => {
        if (!term) return true;
        return (
          inv.childName?.toLowerCase().includes(term) ||
          inv.parentName?.toLowerCase().includes(term) ||
          inv.login?.toLowerCase().includes(term)
        );
      })
      .sort((a, b) => (a.childName || '').localeCompare(b.childName || ''));
  }, [invitations, responses, filter, search]);

  const foodSummary = useMemo(() => {
    const attendingResponses = Object.values(responses).filter((r) => r.attending);
    return {
      sandwich: tally(attendingResponses.map((r) => r.sandwich)),
      bread: tally(attendingResponses.map((r) => r.bread)),
      crisps: tally(attendingResponses.map((r) => r.crisps)),
    };
  }, [responses]);

  const allergyList = useMemo(() => {
    return invitations
      .map((inv) => ({ inv, response: responses[inv.id] }))
      .filter(({ response }) => response && response.allergies && response.allergies.trim());
  }, [invitations, responses]);

  const report = useMemo(
    () => buildReport(invitations, responses, reportScope),
    [invitations, responses, reportScope],
  );

  async function handleDeleteConfirmed() {
    if (!deleteTarget) return;
    await deleteInvitation(deleteTarget.id);
    setDeleteTarget(null);
    setDetailInvitation(null);
  }

  return (
    <div className="admin-shell">
      <div className="admin-header">
        <h1>🦁 Bea Party Dashboard</h1>
        <button type="button" className="btn btn-secondary btn-sm" onClick={() => signOut(auth)}>
          Sign Out
        </button>
      </div>

      <div className="admin-body">
        {loading ? (
          <div className="loading-screen">
            <div className="spinner dark" />
            <p>Loading invitations…</p>
          </div>
        ) : (
          <>
            <div className="stat-grid">
              <div className="stat-card">
                <div className="stat-value">{stats.total}</div>
                <div className="stat-label">Total Invitations</div>
              </div>
              <div className="stat-card">
                <div className="stat-value">{stats.attending}</div>
                <div className="stat-label">Attending</div>
              </div>
              <div className="stat-card">
                <div className="stat-value">{stats.notAttending}</div>
                <div className="stat-label">Not Attending</div>
              </div>
              <div className="stat-card">
                <div className="stat-value">{stats.awaiting}</div>
                <div className="stat-label">Awaiting Response</div>
              </div>
            </div>

            <div className="toolbar">
              <div className="toolbar-filters">
                {FILTERS.map((f) => (
                  <button
                    key={f.key}
                    type="button"
                    className={`filter-chip ${filter === f.key ? 'active' : ''}`}
                    onClick={() => setFilter(f.key)}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
              <input
                className="search-input"
                placeholder="Search child or parent…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              <button type="button" className="btn btn-primary btn-sm" onClick={() => setShowForm(true)}>
                Create Invitation
              </button>
            </div>

            <div className="report-bar">
              <label htmlFor="report-scope">Report</label>
              <select
                id="report-scope"
                className="report-select"
                value={reportScope}
                onChange={(e) => setReportScope(e.target.value)}
              >
                {REPORT_SCOPES.map((s) => (
                  <option key={s.key} value={s.key}>{s.label}</option>
                ))}
              </select>
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => printReport(reportScope)}>
                Download PDF
              </button>
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => downloadCsv(report, reportScope)}>
                Download Excel (CSV)
              </button>
            </div>

            <div className="admin-panel">
              {filteredInvitations.length === 0 ? (
                <div className="empty-state">No invitations found.</div>
              ) : (
                <>
                  <div className="admin-table-wrap">
                    <table className="admin-table">
                      <thead>
                        <tr>
                          <th>Child</th>
                          <th>Parent / Guardian</th>
                          <th>First Name (Login)</th>
                          <th>PIN</th>
                          <th>Parent Email</th>
                          <th>Status</th>
                          <th>Sandwich</th>
                          <th>Bread</th>
                          <th>Crisps</th>
                          <th>Allergies</th>
                          <th>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredInvitations.map((inv) => {
                          const response = responses[inv.id];
                          return (
                            <tr key={inv.id}>
                              <td>{inv.childName}</td>
                              <td>{inv.parentName}</td>
                              <td>{inv.login}</td>
                              <td>{inv.pin}</td>
                              <td>{inv.parentEmail || '—'}</td>
                              <td><StatusBadge invitation={inv} response={response} /></td>
                              <td>{response?.sandwich || '—'}</td>
                              <td>{response?.bread || '—'}</td>
                              <td>{response?.crisps || '—'}</td>
                              <td>{response?.allergies || '—'}</td>
                              <td>
                                <div className="row-actions">
                                  <button type="button" className="btn btn-secondary btn-sm" onClick={() => setDetailInvitation(inv)}>
                                    View
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>

                  <div className="guest-cards">
                    {filteredInvitations.map((inv) => {
                      const response = responses[inv.id];
                      return (
                        <button
                          key={inv.id}
                          type="button"
                          className="guest-card"
                          style={{ textAlign: 'left', border: '1px solid #f0ece1', background: 'white', cursor: 'pointer' }}
                          onClick={() => setDetailInvitation(inv)}
                        >
                          <div className="guest-card-top">
                            <div>
                              <div className="guest-card-name">{inv.childName}</div>
                              <div className="guest-card-sub">{inv.parentName} · {inv.login}</div>
                            </div>
                            <StatusBadge invitation={inv} response={response} />
                          </div>
                          {response?.attending && (
                            <div className="guest-card-sub">
                              {response.sandwich} · {response.bread} · {response.crisps}
                            </div>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </>
              )}
            </div>

            <div className="admin-panel">
              <h2>Food Summary</h2>
              <div className="form-grid cols-2">
                <div className="summary-box">
                  <h3>Sandwiches</h3>
                  {Object.entries(foodSummary.sandwich).length === 0 && <p className="hint">No responses yet.</p>}
                  {Object.entries(foodSummary.sandwich).map(([key, count]) => (
                    <div className="summary-row" key={key}><span>{key}</span><strong>{count}</strong></div>
                  ))}
                </div>
                <div className="summary-box">
                  <h3>Bread</h3>
                  {Object.entries(foodSummary.bread).length === 0 && <p className="hint">No responses yet.</p>}
                  {Object.entries(foodSummary.bread).map(([key, count]) => (
                    <div className="summary-row" key={key}><span>{key}</span><strong>{count}</strong></div>
                  ))}
                </div>
                <div className="summary-box">
                  <h3>Crisps</h3>
                  {Object.entries(foodSummary.crisps).length === 0 && <p className="hint">No responses yet.</p>}
                  {Object.entries(foodSummary.crisps).map(([key, count]) => (
                    <div className="summary-row" key={key}><span>{key}</span><strong>{count}</strong></div>
                  ))}
                </div>
              </div>
            </div>

            <div className="admin-panel">
              <h2>Allergies / Intolerances</h2>
              {allergyList.length === 0 ? (
                <p className="hint">No allergies reported.</p>
              ) : (
                <ul className="allergy-list">
                  {allergyList.map(({ inv, response }) => (
                    <li className="allergy-item" key={inv.id}>
                      <div className="name">{inv.childName}</div>
                      <div>{response.allergies}</div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </>
        )}
      </div>

      <PrintReport report={report} />

      {showForm && (
        <InvitationFormModal
          onClose={() => setShowForm(false)}
          onSaved={() => setShowForm(false)}
        />
      )}

      {editingInvitation && (
        <InvitationFormModal
          invitation={editingInvitation}
          onClose={() => setEditingInvitation(null)}
          onSaved={() => {
            setEditingInvitation(null);
            setDetailInvitation(null);
          }}
        />
      )}

      {detailInvitation && (
        <InvitationDetailModal
          invitation={invitations.find((i) => i.id === detailInvitation.id) || detailInvitation}
          response={responses[detailInvitation.id]}
          onClose={() => setDetailInvitation(null)}
          onEdit={(inv) => {
            setDetailInvitation(null);
            setEditingInvitation(inv);
          }}
          onDelete={(inv) => setDeleteTarget(inv)}
        />
      )}

      {deleteTarget && (
        <div className="modal-overlay" onClick={() => setDeleteTarget(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Delete Invitation</h2>
            </div>
            <p>
              Are you sure you want to delete the invitation for <strong>{deleteTarget.childName}</strong>? This
              will also remove their response. This cannot be undone.
            </p>
            <div className="modal-actions">
              <button type="button" className="btn btn-secondary" onClick={() => setDeleteTarget(null)}>Cancel</button>
              <button type="button" className="btn btn-danger" onClick={handleDeleteConfirmed}>Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

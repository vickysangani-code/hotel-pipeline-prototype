import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useDataStore } from '../context/DataStoreContext';
import { StatusBadge } from '../components/common/StatusBadge';
import { checkQuarterFinalization, finalizeQuarter, generateSimulatedNextBaseline, isQuarterFinalized } from '../services/snapshotService';
import { ACTIVE_QUARTER, BASELINE_QUARTER } from '../services/projectService';

const QUARTER_CHOICES = ['All', BASELINE_QUARTER, ACTIVE_QUARTER];
const STATUS_CHOICES = ['All', 'Draft', 'Submitted', 'ReturnedForCorrection', 'Approved'];
// The PMO finalization action's label is specified verbatim as "Finalize Q3 2026 Quarter"
// (no hyphen) — kept distinct from ACTIVE_QUARTER ("Q3-2026"), which is the data/key format.
const FINALIZE_ACTION_LABEL = 'Finalize Q3 2026 Quarter';

export function PmoReviewQueuePage() {
  const { currentUser } = useAuth();
  const { state, setState, resetPrototypeData } = useDataStore();
  const [developerFilter, setDeveloperFilter] = useState('All');
  const [quarterFilter, setQuarterFilter] = useState(ACTIVE_QUARTER);
  const [statusFilter, setStatusFilter] = useState('Submitted');
  const [search, setSearch] = useState('');
  const [showFinalizeConfirm, setShowFinalizeConfirm] = useState(false);
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [banner, setBanner] = useState<string | null>(null);

  const developers = useMemo(() => state.users.filter((u) => u.role === 'developer'), [state.users]);

  const records = useMemo(() => {
    return state.quarterlyUpdates
      .filter((u) => (developerFilter === 'All' ? true : u.developerId === developerFilter))
      .filter((u) => (quarterFilter === 'All' ? true : u.quarter === quarterFilter))
      .filter((u) => (statusFilter === 'All' ? true : u.status === statusFilter))
      .filter((u) => u.hotelName.toLowerCase().includes(search.trim().toLowerCase()))
      .sort((a, b) => (b.submittedAt ?? '').localeCompare(a.submittedAt ?? ''));
  }, [state.quarterlyUpdates, developerFilter, quarterFilter, statusFilter, search]);

  const finalization = checkQuarterFinalization(state, ACTIVE_QUARTER);
  const alreadyFinalized = isQuarterFinalized(state, ACTIVE_QUARTER);

  function orgName(developerId: string) {
    return state.users.find((u) => u.developerId === developerId)?.organisationName ?? developerId;
  }

  function handleFinalize() {
    if (!currentUser) return;
    try {
      let next = finalizeQuarter(state, ACTIVE_QUARTER, currentUser);
      next = generateSimulatedNextBaseline(next, ACTIVE_QUARTER, 'Q4-2026', currentUser);
      setState(next);
      setBanner(`${ACTIVE_QUARTER} has been finalized and the simulated Q4-2026 baseline was generated.`);
    } catch (err) {
      setBanner(err instanceof Error ? err.message : String(err));
    }
    setShowFinalizeConfirm(false);
  }

  function handleReset() {
    resetPrototypeData();
    setShowResetConfirm(false);
    setBanner('Prototype data has been reset to the original Q2-2026 baseline and Q3-2026 drafts.');
  }

  if (!currentUser) return null;

  return (
    <div>
      <div className="page-title-row">
        <div>
          <h1>Tourism PMO Review Queue</h1>
          <p className="hint">Reviewing as {currentUser.displayName}.</p>
        </div>
        <button type="button" className="btn btn-outline-danger" onClick={() => setShowResetConfirm(true)}>
          Reset Prototype Data
        </button>
      </div>

      {banner && <div className="comments-banner">{banner}</div>}

      <div className="card">
        <h2>{FINALIZE_ACTION_LABEL}</h2>
        {alreadyFinalized ? (
          <p>✅ {ACTIVE_QUARTER} has already been finalized. The approved snapshot is immutable and locked.</p>
        ) : finalization.canFinalize ? (
          <p>All {finalization.totalRecords} active {ACTIVE_QUARTER} record(s) are Approved. The quarter is ready to finalize.</p>
        ) : (
          <div>
            <p>
              {ACTIVE_QUARTER} cannot be finalized yet: {finalization.blockingRecords.length} of{' '}
              {finalization.totalRecords} record(s) are not yet Approved.
            </p>
            <ul>
              {finalization.blockingRecords.map((r) => (
                <li key={r.id}>{r.hotelName || '(unnamed project)'} — <StatusBadge status={r.status} /></li>
              ))}
            </ul>
          </div>
        )}
        <button
          type="button"
          className="btn btn-success"
          disabled={!finalization.canFinalize || alreadyFinalized}
          onClick={() => setShowFinalizeConfirm(true)}
        >
          {FINALIZE_ACTION_LABEL}
        </button>
      </div>

      <div className="card">
        <div className="toolbar">
          <div className="form-field">
            <label htmlFor="developer-filter">Developer</label>
            <select id="developer-filter" value={developerFilter} onChange={(e) => setDeveloperFilter(e.target.value)}>
              <option value="All">All</option>
              {developers.map((d) => <option key={d.developerId} value={d.developerId}>{d.organisationName}</option>)}
            </select>
          </div>
          <div className="form-field">
            <label htmlFor="quarter-filter">Quarter</label>
            <select id="quarter-filter" value={quarterFilter} onChange={(e) => setQuarterFilter(e.target.value)}>
              {QUARTER_CHOICES.map((q) => <option key={q} value={q}>{q}</option>)}
            </select>
          </div>
          <div className="form-field">
            <label htmlFor="status-filter">Submission Status</label>
            <select id="status-filter" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
              {STATUS_CHOICES.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
          <div className="form-field">
            <label htmlFor="search">Search Hotel Name</label>
            <input id="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search…" />
          </div>
        </div>

        {records.length === 0 ? (
          <div className="empty-state">No records match the selected filters.</div>
        ) : (
          <div className="data-table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Developer</th>
                  <th>Quarter</th>
                  <th>Hotel Name</th>
                  <th>Project Stage</th>
                  <th>Project Status</th>
                  <th>Submission Status</th>
                  <th>Submitted Date</th>
                  <th>Review</th>
                </tr>
              </thead>
              <tbody>
                {records.map((r) => (
                  <tr key={r.id}>
                    <td>{orgName(r.developerId)}</td>
                    <td>{r.quarter}{r.isNewProject && <span className="badge-new" style={{ marginLeft: 6 }}>New</span>}</td>
                    <td>{r.hotelName || '(unnamed)'}</td>
                    <td>{r.projectStage}</td>
                    <td>{r.projectStatus}</td>
                    <td><StatusBadge status={r.status} /></td>
                    <td>{r.submittedAt ? new Date(r.submittedAt).toLocaleDateString() : '—'}</td>
                    <td>
                      <Link to={`/pmo/queue/${r.id}/compare`} className="btn btn-sm">Open</Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showFinalizeConfirm && (
        <div className="card" role="dialog" aria-label="Confirm finalization">
          <h2>Confirm: {FINALIZE_ACTION_LABEL}</h2>
          <p>
            This creates one immutable {ACTIVE_QUARTER} Approved Snapshot from every approved record, locks it
            permanently, and generates the simulated Q4-2026 baseline. This action cannot be undone.
          </p>
          <div className="toolbar">
            <button type="button" className="btn" onClick={() => setShowFinalizeConfirm(false)}>Cancel</button>
            <button type="button" className="btn btn-success" onClick={handleFinalize}>Confirm Finalization</button>
          </div>
        </div>
      )}

      {showResetConfirm && (
        <div className="card" role="dialog" aria-label="Confirm reset">
          <h2>⚠ Reset Prototype Data</h2>
          <p>
            This will permanently clear all prototype changes in this browser — new projects, drafts, submissions,
            approvals, reviewer comments, and finalized snapshots — and restore the original Q2-2026 baseline and
            Q3-2026 draft copies. This cannot be undone.
          </p>
          <div className="toolbar">
            <button type="button" className="btn" onClick={() => setShowResetConfirm(false)}>Cancel</button>
            <button type="button" className="btn btn-danger" onClick={handleReset}>Yes, Reset Everything</button>
          </div>
        </div>
      )}
    </div>
  );
}

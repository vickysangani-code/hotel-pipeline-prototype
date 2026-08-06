import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useDataStore } from '../context/DataStoreContext';
import { ACTIVE_QUARTER, isEditable } from '../services/projectService';
import { StatusBadge } from '../components/common/StatusBadge';
import { listOptions } from '../data/seed/listOptions';

const QUARTER_CHOICES = ['Q2-2026', 'Q3-2026'];

export function DeveloperProjectListPage() {
  const { currentUser } = useAuth();
  const { state } = useDataStore();
  const [quarter, setQuarter] = useState(ACTIVE_QUARTER);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  const developerId = currentUser?.developerId ?? '';

  const records = useMemo(() => {
    return state.quarterlyUpdates
      .filter((u) => u.developerId === developerId && u.quarter === quarter)
      .filter((u) => (statusFilter === 'All' ? true : u.status === statusFilter))
      .filter((u) => u.hotelName.toLowerCase().includes(search.trim().toLowerCase()))
      .sort((a, b) => a.hotelName.localeCompare(b.hotelName));
  }, [state.quarterlyUpdates, developerId, quarter, statusFilter, search]);

  if (!currentUser) return null;

  return (
    <div>
      <div className="page-title-row">
        <div>
          <h1>Eagle Hills Project List</h1>
          <p className="hint">
            Developer Organisation: <strong>{currentUser.organisationName}</strong> ({currentUser.developerId}) ·
            Active Update Period: <strong>{ACTIVE_QUARTER}</strong>
          </p>
        </div>
        {quarter === ACTIVE_QUARTER && (
          <Link to="/developer/projects/new" className="btn btn-primary">+ Add New Project</Link>
        )}
      </div>

      <div className="card">
        <div className="toolbar">
          <div className="form-field">
            <label htmlFor="quarter-select">Quarter</label>
            <select id="quarter-select" value={quarter} onChange={(e) => setQuarter(e.target.value)}>
              {QUARTER_CHOICES.map((q) => <option key={q} value={q}>{q}</option>)}
            </select>
          </div>
          <div className="form-field">
            <label htmlFor="status-filter">Submission Status</label>
            <select id="status-filter" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
              <option value="All">All</option>
              <option value="Draft">Draft</option>
              <option value="Submitted">Submitted</option>
              <option value="ReturnedForCorrection">Returned for Correction</option>
              <option value="Approved">Approved</option>
            </select>
          </div>
          <div className="form-field">
            <label htmlFor="search">Search Hotel Name</label>
            <input id="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search…" />
          </div>
        </div>

        {records.length === 0 ? (
          <div className="empty-state">No projects found for the selected quarter/filters.</div>
        ) : (
          <div className="data-table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Update Quarter</th>
                  <th>Hotel Name</th>
                  <th>District</th>
                  <th>Tourism Zone</th>
                  <th>Submission Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {records.map((r) => (
                  <tr key={r.id}>
                    <td>{r.quarter}{r.isNewProject && <span className="badge-new" style={{ marginLeft: 6 }}>New</span>}</td>
                    <td>{r.hotelName}</td>
                    <td>{r.district}</td>
                    <td>{r.tourismZone}</td>
                    <td><StatusBadge status={r.status} /></td>
                    <td>
                      <Link
                        to={isEditable(r) ? `/developer/projects/${r.id}/edit` : `/developer/projects/${r.id}/view`}
                        className="btn btn-sm"
                      >
                        {isEditable(r) ? 'Edit' : 'View'}
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {records.some((r) => r.status === 'ReturnedForCorrection') && (
          <div className="comments-banner" style={{ marginTop: '1rem' }}>
            <strong>Tourism PMO reviewer comments on returned projects:</strong>
            <ul>
              {records
                .filter((r) => r.status === 'ReturnedForCorrection')
                .map((r) => (
                  <li key={r.id}>
                    <strong>{r.hotelName}:</strong> {r.reviewerComments}
                  </li>
                ))}
            </ul>
          </div>
        )}
      </div>

      <p className="hint">City/District/Tourism Zone options are governed by the workbook's List sheet ({listOptions.district.length} districts available).</p>
    </div>
  );
}

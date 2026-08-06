import { useMemo, useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useDataStore } from '../context/DataStoreContext';
import { getAuditForDeveloper, getAuditForProject, getGlobalAudit } from '../services/auditService';
import { fieldLabel, formatValue } from '../lib/fieldLabels';

export function AuditHistoryPage() {
  const { projectId } = useParams<{ projectId?: string }>();
  const { currentUser } = useAuth();
  const { state } = useDataStore();
  const [search, setSearch] = useState('');

  if (!currentUser) return null;

  // Developer view is always scoped to their own records, regardless of URL.
  if (currentUser.role === 'developer' && !projectId) {
    return <Navigate to="/developer/projects" replace />;
  }

  const entries = useMemo(() => {
    if (projectId) {
      const all = getAuditForProject(state, projectId);
      if (currentUser.role === 'developer') {
        return all.filter((e) => e.developerId === currentUser.developerId);
      }
      return all;
    }
    if (currentUser.role === 'tourism_pmo') return getGlobalAudit(state);
    return getAuditForDeveloper(state, currentUser.developerId ?? '');
  }, [state, projectId, currentUser]);

  const filtered = entries.filter((e) => e.hotelProjectId.toLowerCase().includes(search.toLowerCase()) ||
    e.action.toLowerCase().includes(search.toLowerCase()));

  return (
    <div>
      <div className="page-title-row">
        <div>
          <h1>Audit History {projectId ? `— Project ${projectId}` : '(All Projects)'}</h1>
          <p className="hint">
            {currentUser.role === 'tourism_pmo'
              ? 'Full cross-developer audit trail.'
              : 'Audit history for your own projects only.'}
          </p>
        </div>
        {projectId && <Link to={currentUser.role === 'tourism_pmo' ? '/audit' : '/developer/projects'} className="btn">Back</Link>}
      </div>

      <div className="card">
        <div className="toolbar">
          <div className="form-field">
            <label htmlFor="audit-search">Filter</label>
            <input id="audit-search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Project ID or action…" />
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="empty-state">No audit entries found.</div>
        ) : (
          <div className="data-table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Timestamp</th>
                  <th>Project ID</th>
                  <th>Quarter</th>
                  <th>Action</th>
                  <th>Actor</th>
                  <th>Status</th>
                  <th>Version</th>
                  <th>Comment / Changes</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((e) => (
                  <tr key={e.id}>
                    <td>{new Date(e.timestamp).toLocaleString()}</td>
                    <td><Link to={`/audit/${e.hotelProjectId}`}>{e.hotelProjectId}</Link></td>
                    <td>{e.quarter}</td>
                    <td>{e.action}</td>
                    <td>{e.actorName} ({e.actorRole === 'tourism_pmo' ? 'Tourism PMO' : 'Developer'})</td>
                    <td>{e.status}</td>
                    <td>{e.versionNumber}</td>
                    <td>
                      {e.comment && <div>{e.comment}</div>}
                      {e.fieldChanges && e.fieldChanges.length > 0 && (
                        <ul>
                          {e.fieldChanges.map((c) => (
                            <li key={c.field}>
                              {fieldLabel(c.field)}: {formatValue(c.oldValue)} → {formatValue(c.newValue)}
                            </li>
                          ))}
                        </ul>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

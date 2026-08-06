import { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useDataStore } from '../context/DataStoreContext';
import { approveRecord, computeChangedFields, getQuarterlyUpdateById, returnForCorrection } from '../services/projectService';
import { StatusBadge } from '../components/common/StatusBadge';
import { fieldLabel, formatValue } from '../lib/fieldLabels';

const COMPARE_FIELDS = [
  'hotelName', 'city', 'district', 'tourismZone',
  'star', 'hotelType', 'rooms',
  'openingMonth', 'openingQuarter', 'openingYear',
  'projectStage', 'projectStatus', 'projectCompletion', 'cancellationReason', 'delayReason',
  'latitude', 'longitude', 'plotNumber', 'sectorDetails', 'contactNumber',
] as const;

export function ComparisonPage() {
  const { id } = useParams<{ id: string }>();
  const { currentUser } = useAuth();
  const { state, setState } = useDataStore();
  const navigate = useNavigate();
  const [comment, setComment] = useState('');
  const [showReturnForm, setShowReturnForm] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const record = id ? getQuarterlyUpdateById(state, id) : null;
  const previous = useMemo(
    () => (record?.previousQuarterUpdateId ? getQuarterlyUpdateById(state, record.previousQuarterUpdateId) : null),
    [state, record],
  );
  const changedFields = useMemo(
    () => (record ? new Set(computeChangedFields(previous ?? undefined, record).map((c) => c.field)) : new Set()),
    [record, previous],
  );

  if (!currentUser) return null;
  if (!record) {
    return (
      <div className="card">
        <h1>Record not found</h1>
        <Link to="/pmo/queue" className="btn">Back to Review Queue</Link>
      </div>
    );
  }

  function handleApprove() {
    if (!currentUser) return;
    try {
      setState((prev) => approveRecord(prev, record!.id, currentUser));
      navigate(`/pmo/queue/${record!.id}/decision`, { state: { decision: 'Approved' } });
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    }
  }

  function handleReturn() {
    if (!currentUser) return;
    try {
      setState((prev) => returnForCorrection(prev, record!.id, currentUser, comment));
      navigate(`/pmo/queue/${record!.id}/decision`, { state: { decision: 'ReturnedForCorrection', comment } });
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    }
  }

  const canReview = record.status === 'Submitted';

  return (
    <div>
      <div className="page-title-row">
        <div>
          <h1>Old vs New Comparison: {record.hotelName || '(unnamed)'}</h1>
          <p><StatusBadge status={record.status} /> · Quarter {record.quarter} · Quarterly Record ID: {record.id}</p>
        </div>
        <div className="toolbar" style={{ marginBottom: 0 }}>
          <Link to={`/audit/${record.hotelProjectId}`} className="btn">View Audit History</Link>
          <Link to="/pmo/queue" className="btn">Back to Review Queue</Link>
        </div>
      </div>

      {error && <div className="validation-summary" role="alert">{error}</div>}

      {record.isNewProject || !previous ? (
        <div className="comments-banner">
          <strong>New Project — No Previous Quarter Record</strong>
        </div>
      ) : null}

      <div className="card">
        <div className="data-table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Field</th>
                <th>Previous Approved Value ({previous?.quarter ?? '—'})</th>
                <th>Submitted Value ({record.quarter})</th>
              </tr>
            </thead>
            <tbody>
              {COMPARE_FIELDS.map((field) => {
                const changed = changedFields.has(field);
                const oldVal = previous ? (previous as unknown as Record<string, unknown>)[field] : undefined;
                const newVal = (record as unknown as Record<string, unknown>)[field];
                return (
                  <tr key={field}>
                    <td>{fieldLabel(field)}</td>
                    <td className={changed && previous ? 'diff-old' : undefined}>{previous ? formatValue(oldVal) : '—'}</td>
                    <td className={changed ? 'diff-new' : undefined}>{formatValue(newVal)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {canReview && currentUser.role === 'tourism_pmo' && (
        <div className="card">
          <h2>Review Decision</h2>
          <div className="toolbar">
            <button type="button" className="btn btn-success" onClick={handleApprove}>Approve</button>
            <button type="button" className="btn btn-danger" onClick={() => setShowReturnForm(true)}>Return for Correction</button>
          </div>

          {showReturnForm && (
            <div style={{ marginTop: '1rem' }}>
              <div className="form-field full-width">
                <label htmlFor="reviewer-comment">Reviewer Comments (mandatory)</label>
                <textarea id="reviewer-comment" value={comment} onChange={(e) => setComment(e.target.value)} />
                {comment.trim() === '' && <span className="field-error">Comments are required to return a record for correction.</span>}
              </div>
              <div className="toolbar">
                <button type="button" className="btn" onClick={() => setShowReturnForm(false)}>Cancel</button>
                <button type="button" className="btn btn-danger" disabled={comment.trim() === ''} onClick={handleReturn}>
                  Confirm Return for Correction
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {!canReview && (
        <div className="hint">This record is {record.status} and is not currently awaiting review.</div>
      )}
    </div>
  );
}

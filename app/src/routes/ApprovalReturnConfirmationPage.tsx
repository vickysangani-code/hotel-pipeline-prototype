import { Link, useLocation, useParams } from 'react-router-dom';
import { useDataStore } from '../context/DataStoreContext';
import { getQuarterlyUpdateById } from '../services/projectService';
import { StatusBadge } from '../components/common/StatusBadge';

interface NavState {
  decision?: 'Approved' | 'ReturnedForCorrection';
  comment?: string;
}

export function ApprovalReturnConfirmationPage() {
  const { id } = useParams<{ id: string }>();
  const location = useLocation();
  const { state } = useDataStore();
  const navState = (location.state ?? {}) as NavState;

  const record = id ? getQuarterlyUpdateById(state, id) : null;

  if (!record) {
    return (
      <div className="card">
        <h1>Record not found</h1>
        <Link to="/pmo/queue" className="btn">Back to Review Queue</Link>
      </div>
    );
  }

  const approved = record.status === 'Approved';

  return (
    <div className="card" style={{ maxWidth: 640 }}>
      <h1>{approved ? '✅ Project Approved' : '↩ Returned for Correction'}</h1>
      <p><strong>{record.hotelName}</strong> — <StatusBadge status={record.status} /></p>
      {approved ? (
        <>
          <p>Reviewer: {record.reviewerName} · Reviewed: {record.reviewedAt ? new Date(record.reviewedAt).toLocaleString() : '—'}</p>
          <p>Version: {record.versionNumber}</p>
          <p>This record is now locked. It will be included when {record.quarter} is finalized.</p>
        </>
      ) : (
        <>
          <p>Reviewer: {record.reviewerName} · Reviewed: {record.reviewedAt ? new Date(record.reviewedAt).toLocaleString() : '—'}</p>
          <p><strong>Reviewer comments:</strong> {navState.comment ?? record.reviewerComments}</p>
          <p>The developer can now edit and resubmit this record.</p>
        </>
      )}
      <Link to="/pmo/queue" className="btn btn-primary">Back to Review Queue</Link>
    </div>
  );
}

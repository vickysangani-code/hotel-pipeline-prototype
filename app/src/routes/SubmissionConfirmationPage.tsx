import { Link, useParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useDataStore } from '../context/DataStoreContext';
import { getOwnedQuarterlyUpdate } from '../services/projectService';
import { StatusBadge } from '../components/common/StatusBadge';

export function SubmissionConfirmationPage() {
  const { id } = useParams<{ id: string }>();
  const { currentUser } = useAuth();
  const { state } = useDataStore();

  const record = id ? getOwnedQuarterlyUpdate(state, id, currentUser?.developerId ?? '') : null;

  if (!record) {
    return (
      <div className="card">
        <h1>Submission not found</h1>
        <Link to="/developer/projects" className="btn">Back to Project List</Link>
      </div>
    );
  }

  return (
    <div className="card" style={{ maxWidth: 640 }}>
      <h1>✅ Submission Received</h1>
      <p>
        <strong>{record.hotelName}</strong> has been submitted for Tourism PMO review for <strong>{record.quarter}</strong>.
      </p>
      <p>Status: <StatusBadge status={record.status} /></p>
      <p className="hint">Submitted by {record.submittedBy} on {record.submittedAt ? new Date(record.submittedAt).toLocaleString() : '—'}.</p>
      <p>This record is now read-only until Tourism PMO approves it or returns it for correction.</p>
      <Link to="/developer/projects" className="btn btn-primary">Back to Project List</Link>
    </div>
  );
}

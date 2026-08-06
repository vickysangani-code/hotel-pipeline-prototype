import { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useDataStore } from '../context/DataStoreContext';
import { getOwnedQuarterlyUpdate, isEditable, saveDraft, submitForReview } from '../services/projectService';
import { ProjectForm, runValidation, summarizeErrors, valuesFromUpdate, type ProjectFormValues } from '../components/forms/ProjectForm';
import { StatusBadge } from '../components/common/StatusBadge';

/** Handles both "Edit Existing Project" (editable) and read-only "View" for Submitted/Approved records. */
export function ProjectEditPage() {
  const { id } = useParams<{ id: string }>();
  const { currentUser } = useAuth();
  const { state, setState } = useDataStore();
  const navigate = useNavigate();

  // Ownership is validated here on every load, independent of any list filtering —
  // manually editing the URL to another developer's record ID yields "not found".
  const record = useMemo(
    () => (id ? getOwnedQuarterlyUpdate(state, id, currentUser?.developerId ?? '') : null),
    [state, id, currentUser],
  );

  const [values, setValues] = useState<ProjectFormValues | null>(record ? valuesFromUpdate(record) : null);
  const [errors, setErrors] = useState<ReturnType<typeof runValidation>>([]);
  const [confirming, setConfirming] = useState(false);

  if (!currentUser) return null;
  if (!id || !record) {
    return (
      <div className="card">
        <h1>Project not found</h1>
        <p>This project does not exist or does not belong to your developer account.</p>
        <Link to="/developer/projects" className="btn">Back to Project List</Link>
      </div>
    );
  }
  if (!values) return null;

  // Captured as plain consts so closures below keep the non-null narrowing
  // TypeScript already proved above (control-flow narrowing doesn't cross
  // into nested function declarations otherwise).
  const rec = record;
  const user = currentUser;
  const formValues = values;

  const editable = isEditable(rec);

  function handleSaveDraft() {
    // Draft saves intentionally skip mandatory-field validation so a developer
    // can save incomplete work-in-progress; full validation only gates submission.
    setErrors([]);
    setState((prev) => saveDraft(prev, rec.id, user, formValues));
  }

  function handleSubmitClick() {
    const foundErrors = runValidation(formValues);
    setErrors(foundErrors);
    if (foundErrors.length > 0) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    setConfirming(true);
  }

  function confirmSubmit() {
    setState((prev) => submitForReview(prev, rec.id, user, formValues));
    navigate(`/developer/projects/${rec.id}/confirmation`);
  }

  return (
    <div>
      <div className="page-title-row">
        <div>
          <h1>{editable ? 'Edit Project' : 'View Project'}: {record.hotelName || '(unnamed)'}</h1>
          <p><StatusBadge status={record.status} /> · Quarterly Record ID: {record.id}</p>
        </div>
        <div className="toolbar" style={{ marginBottom: 0 }}>
          <Link to={`/audit/${record.hotelProjectId}`} className="btn">View Audit History</Link>
          <Link to="/developer/projects" className="btn">Back to List</Link>
        </div>
      </div>

      {record.status === 'ReturnedForCorrection' && record.reviewerComments && (
        <div className="comments-banner">
          <strong>Tourism PMO reviewer comments:</strong>
          <p>{record.reviewerComments}</p>
        </div>
      )}

      {errors.length > 0 && (
        <div className="validation-summary" role="alert">
          <strong>Please fix the following before submitting:</strong>
          <ul>{summarizeErrors(errors).map((m) => <li key={m}>{m}</li>)}</ul>
        </div>
      )}

      <div className="card">
        <ProjectForm
          values={values}
          onChange={setValues}
          developer={currentUser}
          quarterLabel={record.quarter}
          errors={errors}
          disabled={!editable}
        />

        {editable && (
          <div className="toolbar" style={{ marginTop: '1rem' }}>
            <button type="button" className="btn" onClick={() => navigate('/developer/projects')}>Cancel</button>
            <button type="button" className="btn" onClick={handleSaveDraft}>Save as Draft</button>
            <button type="button" className="btn btn-primary" onClick={handleSubmitClick}>Submit for Review</button>
          </div>
        )}
      </div>

      {confirming && (
        <div className="card" role="dialog" aria-label="Confirm submission">
          <h2>Confirm Submission</h2>
          <p>Submit <strong>{values.hotelName}</strong> for Tourism PMO review? Once submitted, this record becomes read-only until it is reviewed.</p>
          <div className="toolbar">
            <button type="button" className="btn" onClick={() => setConfirming(false)}>Go Back</button>
            <button type="button" className="btn btn-primary" onClick={confirmSubmit}>Confirm and Submit</button>
          </div>
        </div>
      )}
    </div>
  );
}

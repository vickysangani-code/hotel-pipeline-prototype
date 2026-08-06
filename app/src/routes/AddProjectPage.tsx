import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useDataStore } from '../context/DataStoreContext';
import { ACTIVE_QUARTER, createNewProject, saveDraft, submitForReview } from '../services/projectService';
import { ProjectForm, emptyValues, runValidation, summarizeErrors, type ProjectFormValues } from '../components/forms/ProjectForm';

export function AddProjectPage() {
  const { currentUser } = useAuth();
  const { state, setState } = useDataStore();
  const navigate = useNavigate();

  const [values, setValues] = useState<ProjectFormValues>(() => emptyValues(''));
  const [createdId, setCreatedId] = useState<string | null>(null);
  const [errors, setErrors] = useState<ReturnType<typeof runValidation>>([]);
  const [confirming, setConfirming] = useState(false);

  if (!currentUser) return null;
  if (currentUser.role !== 'developer') return <Navigate to="/pmo/queue" replace />;

  // Captured as a plain const so closures below keep the non-null narrowing.
  const user = currentUser;

  function ensureCreated(): string {
    if (createdId) return createdId;
    const { state: nextState, update } = createNewProject(state, user, values);
    setState(nextState);
    setCreatedId(update.id);
    return update.id;
  }

  function handleSaveDraft() {
    const id = ensureCreated();
    setState((prev) => saveDraft(prev, id, user, values));
  }

  function handleSubmitClick() {
    const foundErrors = runValidation(values);
    setErrors(foundErrors);
    if (foundErrors.length > 0) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    setConfirming(true);
  }

  function confirmSubmit() {
    const id = ensureCreated();
    setState((prev) => submitForReview(prev, id, user, values));
    navigate(`/developer/projects/${id}/confirmation`);
  }

  return (
    <div>
      <div className="page-title-row">
        <div>
          <h1>Add New Project</h1>
          <p className="hint">New projects can only be added to the active update cycle: <strong>{ACTIVE_QUARTER}</strong>.</p>
        </div>
        <Link to="/developer/projects" className="btn">Back to List</Link>
      </div>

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
          quarterLabel={ACTIVE_QUARTER}
          errors={errors}
        />
        <div className="toolbar" style={{ marginTop: '1rem' }}>
          <button type="button" className="btn" onClick={() => navigate('/developer/projects')}>Cancel</button>
          <button type="button" className="btn" onClick={handleSaveDraft}>Save as Draft</button>
          <button type="button" className="btn btn-primary" onClick={handleSubmitClick}>Submit for Review</button>
        </div>
      </div>

      {confirming && (
        <div className="card" role="dialog" aria-label="Confirm submission">
          <h2>Confirm Submission</h2>
          <p>Submit <strong>{values.hotelName}</strong> as a new project for Tourism PMO review?</p>
          <div className="toolbar">
            <button type="button" className="btn" onClick={() => setConfirming(false)}>Go Back</button>
            <button type="button" className="btn btn-primary" onClick={confirmSubmit}>Confirm and Submit</button>
          </div>
        </div>
      )}
    </div>
  );
}

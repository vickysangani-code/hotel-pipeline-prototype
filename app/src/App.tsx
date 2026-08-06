import { Navigate, Route, Routes } from 'react-router-dom';
import { Header } from './components/layout/Header';
import { RequireRole } from './components/layout/RequireRole';
import { useAuth } from './context/AuthContext';
import { LoginPage } from './routes/LoginPage';
import { DeveloperProjectListPage } from './routes/DeveloperProjectListPage';
import { ProjectEditPage } from './routes/ProjectEditPage';
import { AddProjectPage } from './routes/AddProjectPage';
import { SubmissionConfirmationPage } from './routes/SubmissionConfirmationPage';
import { PmoReviewQueuePage } from './routes/PmoReviewQueuePage';
import { ComparisonPage } from './routes/ComparisonPage';
import { ApprovalReturnConfirmationPage } from './routes/ApprovalReturnConfirmationPage';
import { AuditHistoryPage } from './routes/AuditHistoryPage';
import { ApprovedExportPage } from './routes/ApprovedExportPage';
import { Q4BaselinePage } from './routes/Q4BaselinePage';

function HomeRedirect() {
  const { currentUser } = useAuth();
  if (!currentUser) return <Navigate to="/login" replace />;
  return <Navigate to={currentUser.role === 'developer' ? '/developer/projects' : '/pmo/queue'} replace />;
}

export default function App() {
  return (
    <div className="app-shell">
      <Header />
      <main className="app-main">
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/" element={<HomeRedirect />} />

          <Route path="/developer/projects" element={<RequireRole role="developer"><DeveloperProjectListPage /></RequireRole>} />
          <Route path="/developer/projects/new" element={<RequireRole role="developer"><AddProjectPage /></RequireRole>} />
          <Route path="/developer/projects/:id/edit" element={<RequireRole role="developer"><ProjectEditPage /></RequireRole>} />
          <Route path="/developer/projects/:id/view" element={<RequireRole role="developer"><ProjectEditPage /></RequireRole>} />
          <Route path="/developer/projects/:id/confirmation" element={<RequireRole role="developer"><SubmissionConfirmationPage /></RequireRole>} />

          <Route path="/pmo/queue" element={<RequireRole role="tourism_pmo"><PmoReviewQueuePage /></RequireRole>} />
          <Route path="/pmo/queue/:id/compare" element={<RequireRole role="tourism_pmo"><ComparisonPage /></RequireRole>} />
          <Route path="/pmo/queue/:id/decision" element={<RequireRole role="tourism_pmo"><ApprovalReturnConfirmationPage /></RequireRole>} />
          <Route path="/pmo/export" element={<RequireRole role="tourism_pmo"><ApprovedExportPage /></RequireRole>} />

          <Route path="/audit" element={<RequireRole role="tourism_pmo"><AuditHistoryPage /></RequireRole>} />
          <Route path="/audit/:projectId" element={<RequireRole role="any"><AuditHistoryPage /></RequireRole>} />

          <Route path="/baseline/q4-2026" element={<RequireRole role="any"><Q4BaselinePage /></RequireRole>} />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <footer className="app-footer">
        Hotel Pipeline Quarterly Update Portal — Sanitized Demonstration Prototype. Not connected to any production or DCT system.
      </footer>
    </div>
  );
}

import { NavLink } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export function Header() {
  const { currentUser, logout } = useAuth();

  return (
    <>
      <div className="prototype-banner">PROTOTYPE ENVIRONMENT — SANITIZED DEMO DATA ONLY</div>
      <header className="app-header">
        <div className="app-header__brand">
          Hotel Pipeline Quarterly Update Portal
          <span>Prototype — not connected to any production or DCT system</span>
        </div>
        {currentUser && (
          <nav className="app-nav">
            {currentUser.role === 'developer' && (
              <NavLink to="/developer/projects" className={({ isActive }) => (isActive ? 'active' : '')}>
                My Projects
              </NavLink>
            )}
            {currentUser.role === 'tourism_pmo' && (
              <>
                <NavLink to="/pmo/queue" className={({ isActive }) => (isActive ? 'active' : '')}>
                  Review Queue
                </NavLink>
                <NavLink to="/audit" className={({ isActive }) => (isActive ? 'active' : '')}>
                  Audit History
                </NavLink>
                <NavLink to="/pmo/export" className={({ isActive }) => (isActive ? 'active' : '')}>
                  Approved Export
                </NavLink>
              </>
            )}
            <NavLink to="/baseline/q4-2026" className={({ isActive }) => (isActive ? 'active' : '')}>
              Q4-2026 Baseline (Simulated)
            </NavLink>
          </nav>
        )}
        {currentUser && (
          <div className="app-header__user">
            <span>
              {currentUser.displayName}
              {currentUser.organisationName ? ` — ${currentUser.organisationName}` : ' — Tourism PMO Admin'}
            </span>
            <button type="button" className="btn btn-sm nav-link" onClick={logout}>
              Logout
            </button>
          </div>
        )}
      </header>
    </>
  );
}

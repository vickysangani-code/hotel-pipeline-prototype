import { useState, type FormEvent } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export function LoginPage() {
  const { currentUser, login } = useAuth();
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);

  if (currentUser) {
    return <Navigate to={currentUser.role === 'developer' ? '/developer/projects' : '/pmo/queue'} replace />;
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const ok = login(username, password);
    if (!ok) {
      setError('Invalid username or password.');
      return;
    }
    setError(null);
    navigate('/', { replace: true });
  }

  return (
    <div className="app-main" style={{ maxWidth: 480 }}>
      <div className="card">
        <h1>Hotel Pipeline Quarterly Update Portal</h1>
        <p className="hint">Prototype sign-in — front-end demonstration authentication only.</p>
        <form onSubmit={handleSubmit}>
          <div className="form-field" style={{ marginBottom: '0.85rem' }}>
            <label htmlFor="username">Username</label>
            <input id="username" value={username} onChange={(e) => setUsername(e.target.value)} autoComplete="username" />
          </div>
          <div className="form-field" style={{ marginBottom: '0.85rem' }}>
            <label htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
            />
          </div>
          {error && <div className="field-error" role="alert">{error}</div>}
          <button type="submit" className="btn btn-primary" style={{ marginTop: '0.5rem' }}>
            Log In
          </button>
        </form>
      </div>

      <div className="demo-credentials">
        <strong>Demonstration accounts (prototype only)</strong>
        <p>
          This login is a front-end simulation for demonstration purposes only and is <strong>not suitable for
          production use</strong>. Credentials are stored in plain text in the prototype's seed data.
        </p>
        <table>
          <tbody>
            <tr><td colSpan={2}><strong>Developer</strong></td></tr>
            <tr><td>Username</td><td>eaglehills.demo</td></tr>
            <tr><td>Password</td><td>Demo@123</td></tr>
            <tr><td colSpan={2}><strong>Tourism PMO</strong></td></tr>
            <tr><td>Username</td><td>tourismpmo.demo</td></tr>
            <tr><td>Password</td><td>Admin@123</td></tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}

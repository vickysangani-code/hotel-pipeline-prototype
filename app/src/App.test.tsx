import { describe, expect, it, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import App from './App';
import { DataStoreProvider } from './context/DataStoreContext';
import { AuthProvider, SESSION_KEY } from './context/AuthContext';

function renderApp(initialEntries: string[]) {
  return render(
    <MemoryRouter initialEntries={initialEntries}>
      <DataStoreProvider>
        <AuthProvider>
          <App />
        </AuthProvider>
      </DataStoreProvider>
    </MemoryRouter>,
  );
}

function loginAsDeveloper() {
  window.sessionStorage.setItem(SESSION_KEY, 'USER-EAGLEHILLS');
}

function loginAsPmo() {
  window.sessionStorage.setItem(SESSION_KEY, 'USER-TOURISMPMO');
}

describe('App integration', () => {
  beforeEach(() => {
    window.localStorage.clear();
    window.sessionStorage.clear();
  });

  it('case 1/2: developer login succeeds with correct credentials and fails with incorrect ones via the UI', async () => {
    const user = userEvent.setup();
    renderApp(['/login']);

    await user.type(screen.getByLabelText('Username'), 'eaglehills.demo');
    await user.type(screen.getByLabelText('Password'), 'WrongPassword');
    await user.click(screen.getByRole('button', { name: 'Log In' }));
    expect(await screen.findByRole('alert')).toHaveTextContent(/invalid/i);

    await user.clear(screen.getByLabelText('Password'));
    await user.type(screen.getByLabelText('Password'), 'Demo@123');
    await user.click(screen.getByRole('button', { name: 'Log In' }));

    await waitFor(() => expect(screen.getByRole('heading', { name: /Eagle Hills Project List/i })).toBeInTheDocument());
  });

  it('case 3: an unauthenticated user hitting a protected route is redirected to login', async () => {
    renderApp(['/pmo/queue']);
    await waitFor(() => expect(screen.getByRole('heading', { name: /Hotel Pipeline Quarterly Update Portal/i })).toBeInTheDocument());
    expect(screen.getByLabelText('Username')).toBeInTheDocument();
  });

  it('case 3: a Developer cannot access the Tourism PMO review queue route', async () => {
    loginAsDeveloper();
    renderApp(['/pmo/queue']);
    await waitFor(() => expect(screen.getByRole('heading', { name: /Eagle Hills Project List/i })).toBeInTheDocument());
    expect(screen.queryByRole('heading', { name: /Tourism PMO Review Queue/i })).not.toBeInTheDocument();
  });

  it('case 3: a Developer cannot access the global Audit History route', async () => {
    loginAsDeveloper();
    renderApp(['/audit']);
    await waitFor(() => expect(screen.getByRole('heading', { name: /Eagle Hills Project List/i })).toBeInTheDocument());
  });

  it('case 3: a Developer cannot access the Approved Export route', async () => {
    loginAsDeveloper();
    renderApp(['/pmo/export']);
    await waitFor(() => expect(screen.getByRole('heading', { name: /Eagle Hills Project List/i })).toBeInTheDocument());
  });

  it('case 3: Tourism PMO cannot access the developer Add New Project route', async () => {
    loginAsPmo();
    renderApp(['/developer/projects/new']);
    await waitFor(() => expect(screen.getByRole('heading', { name: /Tourism PMO Review Queue/i })).toBeInTheDocument());
  });

  it('case 3: Tourism PMO cannot access a developer Edit Project route', async () => {
    loginAsPmo();
    renderApp(['/developer/projects/anything/edit']);
    await waitFor(() => expect(screen.getByRole('heading', { name: /Tourism PMO Review Queue/i })).toBeInTheDocument());
  });

  it('case 4: Eagle Hills project list shows exactly its own six Q3-2026 records', async () => {
    loginAsDeveloper();
    renderApp(['/developer/projects']);
    await waitFor(() => expect(screen.getByRole('heading', { name: /Eagle Hills Project List/i })).toBeInTheDocument());
    expect(await screen.findByText('Eagle Hills Hotel A')).toBeInTheDocument();
    expect(screen.getByText('Eagle Hills Hotel F')).toBeInTheDocument();
    const rows = screen.getAllByRole('row');
    expect(rows.length).toBe(7); // header + 6 records
  });

  it('case 5: opening another developer\'s project by URL shows "not found", not their data', async () => {
    loginAsDeveloper();
    renderApp(['/developer/projects/QREC-DOES-NOT-BELONG-TO-EAGLE-HILLS/edit']);
    await waitFor(() => expect(screen.getByRole('heading', { name: /Project not found/i })).toBeInTheDocument());
  });

  it('renders the permanent prototype banner on every screen', async () => {
    loginAsDeveloper();
    renderApp(['/developer/projects']);
    expect(screen.getByText('PROTOTYPE ENVIRONMENT — SANITIZED DEMO DATA ONLY')).toBeInTheDocument();
  });
});

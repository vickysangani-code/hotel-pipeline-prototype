import type { AppState, User } from '../data/types';

/**
 * Front-end-only demo authentication. Credentials are checked against the
 * in-memory/localStorage-seeded user list. This is NOT a real auth system —
 * see PROTOTYPE_LIMITATIONS.md and PRODUCTION_HANDOVER.md.
 */
export function login(state: AppState, username: string, password: string): User | null {
  const user = state.users.find(
    (u) => u.username.toLowerCase() === username.trim().toLowerCase() && u.password === password,
  );
  return user ?? null;
}

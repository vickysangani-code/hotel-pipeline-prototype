import { describe, expect, it } from 'vitest';
import { buildInitialState } from './seedState';
import { login } from './authService';

describe('authService.login', () => {
  const state = buildInitialState();

  it('case 1: developer login succeeds with correct demo credentials', () => {
    const user = login(state, 'eaglehills.demo', 'Demo@123');
    expect(user).not.toBeNull();
    expect(user?.role).toBe('developer');
    expect(user?.developerId).toBe('DEV-EAGLE-HILLS-001');
  });

  it('Tourism PMO login succeeds with correct demo credentials', () => {
    const user = login(state, 'tourismpmo.demo', 'Admin@123');
    expect(user).not.toBeNull();
    expect(user?.role).toBe('tourism_pmo');
  });

  it('case 2: incorrect password is rejected', () => {
    expect(login(state, 'eaglehills.demo', 'WrongPassword')).toBeNull();
  });

  it('case 2: incorrect username is rejected', () => {
    expect(login(state, 'nobody.demo', 'Demo@123')).toBeNull();
  });

  it('username match is case-insensitive but password is not', () => {
    expect(login(state, 'EagleHills.Demo', 'Demo@123')).not.toBeNull();
    expect(login(state, 'eaglehills.demo', 'demo@123')).toBeNull();
  });
});

import { describe, expect, it, beforeEach } from 'vitest';
import { loadState, resetState, saveState, STORAGE_KEY } from './storage';
import { EAGLE_HILLS_DEVELOPER_ID } from './seedState';
import { ACTIVE_QUARTER, approveRecord, submitForReview } from './projectService';
import type { User } from '../data/types';

const developer: User = {
  id: 'USER-EAGLEHILLS', username: 'eaglehills.demo', password: 'Demo@123',
  role: 'developer', developerId: EAGLE_HILLS_DEVELOPER_ID, organisationName: 'Eagle Hills',
  displayName: 'Eagle Hills Developer',
};
const pmo: User = {
  id: 'USER-TOURISMPMO', username: 'tourismpmo.demo', password: 'Admin@123',
  role: 'tourism_pmo', displayName: 'Tourism PMO Reviewer',
};

describe('storage / Reset Prototype Data (case 30)', () => {
  beforeEach(() => window.localStorage.clear());

  it('loadState seeds a fresh state when nothing is stored', () => {
    const state = loadState();
    expect(state.quarterlyUpdates.length).toBe(12); // 6 Q2 + 6 Q3
    expect(state.users.length).toBe(2);
  });

  it('reset restores the initial demo state after changes were made', () => {
    let state = loadState();
    const q3 = state.quarterlyUpdates.find((u) => u.quarter === ACTIVE_QUARTER)!;
    const values = {
      hotelName: 'Mutated Name', city: q3.city, district: q3.district, tourismZone: q3.tourismZone,
      star: q3.star, hotelType: q3.hotelType, rooms: String(q3.rooms),
      openingMonth: q3.openingMonth, openingYear: String(q3.openingYear),
      projectStage: q3.projectStage, projectStatus: q3.projectStatus, projectCompletion: q3.projectCompletion,
      cancellationReason: '', delayReason: '',
      locationLink: q3.locationLink, latitude: String(q3.latitude), longitude: String(q3.longitude),
      plotNumber: q3.plotNumber, sectorDetails: q3.sectorDetails, contactNumber: q3.contactNumber,
    };
    state = submitForReview(state, q3.id, developer, values);
    state = approveRecord(state, q3.id, pmo);
    saveState(state);

    expect(window.localStorage.getItem(STORAGE_KEY)).toBeTruthy();
    const beforeReset = loadState();
    expect(beforeReset.quarterlyUpdates.find((u) => u.id === q3.id)?.hotelName).toBe('Mutated Name');
    expect(beforeReset.quarterlyUpdates.find((u) => u.id === q3.id)?.status).toBe('Approved');

    const fresh = resetState();
    expect(fresh.quarterlyUpdates.length).toBe(12);
    expect(fresh.quarterlyUpdates.every((u) => u.quarter !== ACTIVE_QUARTER || u.status === 'Draft')).toBe(true);
    expect(fresh.users.length).toBe(2);
    expect(fresh.snapshots.length).toBe(1); // only the Q2-2026 baseline snapshot

    const reloaded = loadState();
    expect(reloaded.quarterlyUpdates.length).toBe(12);
  });
});

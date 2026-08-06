import { describe, expect, it } from 'vitest';
import { buildInitialState, EAGLE_HILLS_DEVELOPER_ID } from './seedState';
import { ACTIVE_QUARTER, approveRecord, submitForReview } from './projectService';
import { finalizeQuarter, getSnapshot } from './snapshotService';
import { snapshotToCsv, snapshotToJson } from './exportService';
import type { AppState, User } from '../data/types';

const developer: User = {
  id: 'USER-EAGLEHILLS', username: 'eaglehills.demo', password: 'Demo@123',
  role: 'developer', developerId: EAGLE_HILLS_DEVELOPER_ID, organisationName: 'Eagle Hills',
  displayName: 'Eagle Hills Developer',
};
const pmo: User = {
  id: 'USER-TOURISMPMO', username: 'tourismpmo.demo', password: 'Admin@123',
  role: 'tourism_pmo', displayName: 'Tourism PMO Reviewer',
};

function finalizedQ3(): AppState {
  let state = buildInitialState();
  for (const u of state.quarterlyUpdates.filter((r) => r.quarter === ACTIVE_QUARTER)) {
    const values = {
      hotelName: u.hotelName, city: u.city, district: u.district, tourismZone: u.tourismZone,
      star: u.star, hotelType: u.hotelType, rooms: String(u.rooms),
      openingMonth: u.openingMonth, openingYear: String(u.openingYear),
      projectStage: u.projectStage, projectStatus: u.projectStatus, projectCompletion: u.projectCompletion,
      cancellationReason: '', delayReason: '',
      locationLink: u.locationLink, latitude: String(u.latitude), longitude: String(u.longitude),
      plotNumber: u.plotNumber, sectorDetails: u.sectorDetails, contactNumber: u.contactNumber,
    };
    state = submitForReview(state, u.id, developer, values);
    state = approveRecord(state, u.id, pmo);
  }
  return finalizeQuarter(state, ACTIVE_QUARTER, pmo);
}

describe('Approved data export (cases 28, 29)', () => {
  it('case 28: CSV export contains finalized approved data', () => {
    const state = finalizedQ3();
    const snapshot = getSnapshot(state, ACTIVE_QUARTER)!;
    const csv = snapshotToCsv(snapshot);
    const lines = csv.trim().split('\n');
    expect(lines.length).toBe(7); // header + 6 records
    expect(csv).toContain('developerId');
    expect(csv).toContain(EAGLE_HILLS_DEVELOPER_ID);
    expect(csv).toContain('Eagle Hills Hotel A');
    expect(csv).toContain('Approved');
  });

  it('case 29: JSON export contains finalized approved data', () => {
    const state = finalizedQ3();
    const snapshot = getSnapshot(state, ACTIVE_QUARTER)!;
    const json = JSON.parse(snapshotToJson(snapshot));
    expect(json.quarter).toBe(ACTIVE_QUARTER);
    expect(json.recordCount).toBe(6);
    expect(json.records).toHaveLength(6);
    expect(json.records[0]).toHaveProperty('developerId', EAGLE_HILLS_DEVELOPER_ID);
    expect(json.records.every((r: { submissionStatus: string }) => r.submissionStatus === 'Approved')).toBe(true);
  });
});

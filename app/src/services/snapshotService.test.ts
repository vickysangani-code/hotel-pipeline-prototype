import { describe, expect, it } from 'vitest';
import { buildInitialState, EAGLE_HILLS_DEVELOPER_ID } from './seedState';
import { ACTIVE_QUARTER, BASELINE_QUARTER, approveRecord, submitForReview } from './projectService';
import { checkQuarterFinalization, finalizeQuarter, generateSimulatedNextBaseline, getSnapshot, isQuarterFinalized } from './snapshotService';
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

function approveAllQ3(state: AppState): AppState {
  let next = state;
  for (const u of next.quarterlyUpdates.filter((r) => r.quarter === ACTIVE_QUARTER)) {
    const values = {
      hotelName: u.hotelName, city: u.city, district: u.district, tourismZone: u.tourismZone,
      star: u.star, hotelType: u.hotelType, rooms: String(u.rooms),
      openingMonth: u.openingMonth, openingYear: String(u.openingYear),
      projectStage: u.projectStage, projectStatus: u.projectStatus, projectCompletion: u.projectCompletion,
      cancellationReason: u.cancellationReason === 'Not Applicable' ? '' : u.cancellationReason,
      delayReason: u.delayReason === 'Not Applicable' ? '' : u.delayReason,
      locationLink: u.locationLink, latitude: String(u.latitude), longitude: String(u.longitude),
      plotNumber: u.plotNumber, sectorDetails: u.sectorDetails, contactNumber: u.contactNumber,
    };
    next = submitForReview(next, u.id, developer, values);
    next = approveRecord(next, u.id, pmo);
  }
  return next;
}

describe('Quarter finalization gating (cases 23, 24)', () => {
  it('case 23: Q3 snapshot cannot be created while any record is not Approved', () => {
    const state = buildInitialState();
    const check = checkQuarterFinalization(state, ACTIVE_QUARTER);
    expect(check.canFinalize).toBe(false);
    expect(check.blockingRecords.length).toBeGreaterThan(0);
    expect(() => finalizeQuarter(state, ACTIVE_QUARTER, pmo)).toThrow();
  });

  it('finalization is blocked even if only one of six records is not yet approved', () => {
    const state = buildInitialState();
    let next = approveAllQ3(state);
    // Revert one record back to Draft by re-editing it after return.
    const target = next.quarterlyUpdates.find((u) => u.quarter === ACTIVE_QUARTER)!;
    // Force it back to Submitted via a fresh submit isn't valid once Approved,
    // so instead verify the check against a state where one record lags behind.
    const partialState: AppState = {
      ...next,
      quarterlyUpdates: next.quarterlyUpdates.map((u) =>
        u.id === target.id ? { ...u, status: 'Submitted' as const, locked: true } : u,
      ),
    };
    expect(checkQuarterFinalization(partialState, ACTIVE_QUARTER).canFinalize).toBe(false);
  });

  it('case 24: Q3 snapshot can be created after every Q3 record is Approved', () => {
    const state = buildInitialState();
    const approved = approveAllQ3(state);
    const check = checkQuarterFinalization(approved, ACTIVE_QUARTER);
    expect(check.canFinalize).toBe(true);
    const finalized = finalizeQuarter(approved, ACTIVE_QUARTER, pmo);
    expect(isQuarterFinalized(finalized, ACTIVE_QUARTER)).toBe(true);
    const snapshot = getSnapshot(finalized, ACTIVE_QUARTER);
    expect(snapshot?.records.length).toBe(6);
    expect(snapshot?.finalizedBy).toBe('Tourism PMO Reviewer');
  });

  it('rejects finalizing a non-PMO user', () => {
    const state = buildInitialState();
    const approved = approveAllQ3(state);
    expect(() => finalizeQuarter(approved, ACTIVE_QUARTER, developer)).toThrow();
  });

  it('refuses to finalize the same quarter twice (never overwrites a snapshot)', () => {
    const state = buildInitialState();
    const approved = approveAllQ3(state);
    const finalized = finalizeQuarter(approved, ACTIVE_QUARTER, pmo);
    expect(() => finalizeQuarter(finalized, ACTIVE_QUARTER, pmo)).toThrow();
  });
});

describe('Q2 immutability and Q3 finalization immutability (cases 25, 26)', () => {
  it('case 25: Q2 snapshot remains unchanged after Q3 workflow activity', () => {
    const state = buildInitialState();
    const q2SnapshotBefore = JSON.stringify(getSnapshot(state, BASELINE_QUARTER));
    const approved = approveAllQ3(state);
    const finalized = finalizeQuarter(approved, ACTIVE_QUARTER, pmo);
    const q2SnapshotAfter = JSON.stringify(getSnapshot(finalized, BASELINE_QUARTER));
    expect(q2SnapshotAfter).toBe(q2SnapshotBefore);
  });

  it('case 26: the finalized Q3 snapshot is immutable (a new finalize call is rejected, not merged)', () => {
    const state = buildInitialState();
    const approved = approveAllQ3(state);
    const finalized = finalizeQuarter(approved, ACTIVE_QUARTER, pmo);
    const snapshotRecordCount = finalized.snapshots.length;
    expect(() => finalizeQuarter(finalized, ACTIVE_QUARTER, pmo)).toThrow();
    // Snapshot list is untouched by the rejected attempt.
    expect(finalized.snapshots.length).toBe(snapshotRecordCount);
  });
});

describe('Simulated Q4-2026 baseline (case 27)', () => {
  it('case 27: Q4 simulated baseline can only be generated from a finalized Q3 snapshot', () => {
    const state = buildInitialState();
    expect(() => generateSimulatedNextBaseline(state, ACTIVE_QUARTER, 'Q4-2026', pmo)).toThrow();

    const approved = approveAllQ3(state);
    const finalized = finalizeQuarter(approved, ACTIVE_QUARTER, pmo);
    const withQ4 = generateSimulatedNextBaseline(finalized, ACTIVE_QUARTER, 'Q4-2026', pmo);
    const q4 = getSnapshot(withQ4, 'Q4-2026');
    expect(q4?.isSimulated).toBe(true);
    expect(q4?.records.length).toBe(6);
    expect(q4?.generatedFromSnapshotId).toBe(getSnapshot(finalized, ACTIVE_QUARTER)?.id);
  });

  it('does not duplicate the simulated baseline if generated twice', () => {
    const state = buildInitialState();
    const approved = approveAllQ3(state);
    const finalized = finalizeQuarter(approved, ACTIVE_QUARTER, pmo);
    const once = generateSimulatedNextBaseline(finalized, ACTIVE_QUARTER, 'Q4-2026', pmo);
    const twice = generateSimulatedNextBaseline(once, ACTIVE_QUARTER, 'Q4-2026', pmo);
    expect(twice.snapshots.filter((s) => s.quarter === 'Q4-2026').length).toBe(1);
  });
});

import { describe, expect, it } from 'vitest';
import { buildInitialState, EAGLE_HILLS_DEVELOPER_ID } from './seedState';
import {
  ACTIVE_QUARTER,
  BASELINE_QUARTER,
  approveRecord,
  createNewProject,
  getOwnedQuarterlyUpdate,
  isEditable,
  listDeveloperUpdatesForQuarter,
  returnForCorrection,
  saveDraft,
  submitForReview,
} from './projectService';
import { OTHER_DEVELOPER_ID } from '../data/seed/users';
import type { QuarterlyUpdate, User } from '../data/types';
import type { ProjectFormValues } from '../lib/validation';

const developer: User = {
  id: 'USER-EAGLEHILLS',
  username: 'eaglehills.demo',
  password: 'Demo@123',
  role: 'developer',
  developerId: EAGLE_HILLS_DEVELOPER_ID,
  organisationName: 'Eagle Hills',
  displayName: 'Eagle Hills Developer',
};

const pmo: User = {
  id: 'USER-TOURISMPMO',
  username: 'tourismpmo.demo',
  password: 'Admin@123',
  role: 'tourism_pmo',
  displayName: 'Tourism PMO Reviewer',
};

function formValuesFrom(u: QuarterlyUpdate, overrides: Partial<ProjectFormValues> = {}): ProjectFormValues {
  return {
    hotelName: u.hotelName, city: u.city, district: u.district, tourismZone: u.tourismZone,
    star: u.star, hotelType: u.hotelType, rooms: String(u.rooms),
    openingMonth: u.openingMonth, openingYear: String(u.openingYear),
    projectStage: u.projectStage, projectStatus: u.projectStatus, projectCompletion: u.projectCompletion,
    cancellationReason: u.cancellationReason === 'Not Applicable' ? '' : u.cancellationReason,
    delayReason: u.delayReason === 'Not Applicable' ? '' : u.delayReason,
    locationLink: u.locationLink, latitude: String(u.latitude), longitude: String(u.longitude),
    plotNumber: u.plotNumber, sectorDetails: u.sectorDetails, contactNumber: u.contactNumber,
    ...overrides,
  };
}

describe('access control and ownership (cases 4, 5)', () => {
  it('case 4: Eagle Hills sees only Eagle Hills records for Q3-2026', () => {
    const state = buildInitialState();
    const records = listDeveloperUpdatesForQuarter(state, EAGLE_HILLS_DEVELOPER_ID, ACTIVE_QUARTER);
    expect(records.length).toBe(6);
    expect(records.every((r) => r.developerId === EAGLE_HILLS_DEVELOPER_ID)).toBe(true);
  });

  it('case 5: URL manipulation to another developer\'s project ID returns null, not the record', () => {
    let state = buildInitialState();
    // Test-only record belonging to a different developer, never seeded into
    // the live prototype — used solely to prove ownership validation works.
    const { state: withOtherProject, update: otherUpdate } = createNewProject(
      state,
      { ...developer, developerId: OTHER_DEVELOPER_ID, organisationName: 'Other Developer Co.' },
      formValuesFrom({
        id: 'x', hotelProjectId: 'x', developerId: OTHER_DEVELOPER_ID, quarter: ACTIVE_QUARTER, isNewProject: true,
        hotelName: 'Rival Hotel', ownerName: 'Other Developer Co.', city: 'Abu Dhabi', district: 'AL LULU ISLAND',
        tourismZone: 'Others', star: '5 Star', hotelType: 'Hotel', rooms: 50,
        openingMonth: 'Dec', openingQuarter: 'Q4', openingYear: 2030,
        projectStage: 'Announced/Not started', projectStatus: 'On track', projectCompletion: '0%',
        cancellationReason: 'Not Applicable', delayReason: 'Not Applicable',
        latitude: 24.4, longitude: 54.3, locationLink: '', plotNumber: 'X', sectorDetails: 'X', contactNumber: '971 50 111 1111',
        status: 'Draft', locked: false, versionNumber: 1,
        createdBy: 'x', createdAt: 'x', updatedBy: 'x', updatedAt: 'x',
      } as QuarterlyUpdate),
    );
    state = withOtherProject;

    // Eagle Hills developer must not be able to open the other developer's record by ID.
    const result = getOwnedQuarterlyUpdate(state, otherUpdate.id, EAGLE_HILLS_DEVELOPER_ID);
    expect(result).toBeNull();

    // But the rightful owner can.
    const ownResult = getOwnedQuarterlyUpdate(state, otherUpdate.id, OTHER_DEVELOPER_ID);
    expect(ownResult).not.toBeNull();
  });
});

describe('Owner Name (cases 6, 7)', () => {
  it('case 6: Owner Name comes from the login profile on new project creation', () => {
    const state = buildInitialState();
    const { update } = createNewProject(state, developer, formValuesFrom(state.quarterlyUpdates[0], { hotelName: 'New Hotel' }));
    expect(update.ownerName).toBe('Eagle Hills');
  });

  it('case 7: Owner Name cannot be changed via the editable form values (no such field exists)', () => {
    const state = buildInitialState();
    const existing = state.quarterlyUpdates.find((u) => u.quarter === ACTIVE_QUARTER)!;
    const values = formValuesFrom(existing);
    // ProjectFormValues intentionally has no ownerName property — TypeScript
    // would reject `values.ownerName = 'Hacked'` at compile time.
    expect('ownerName' in values).toBe(false);
    const next = saveDraft(state, existing.id, developer, values);
    const updated = next.quarterlyUpdates.find((u) => u.id === existing.id)!;
    expect(updated.ownerName).toBe(existing.ownerName);
  });
});

describe('Q3 baseline copy independence (case 8)', () => {
  it('editing a Q3 record does not mutate the Q2 baseline record', () => {
    const state = buildInitialState();
    const q3 = state.quarterlyUpdates.find((u) => u.quarter === ACTIVE_QUARTER)!;
    const q2 = state.quarterlyUpdates.find((u) => u.id === q3.previousQuarterUpdateId)!;
    const originalQ2HotelName = q2.hotelName;

    const next = saveDraft(state, q3.id, developer, formValuesFrom(q3, { hotelName: 'Renamed Hotel Q3' }));

    const q2After = next.quarterlyUpdates.find((u) => u.id === q2.id)!;
    const q3After = next.quarterlyUpdates.find((u) => u.id === q3.id)!;
    expect(q2After.hotelName).toBe(originalQ2HotelName);
    expect(q3After.hotelName).toBe('Renamed Hotel Q3');
  });
});

describe('Cancellation and delay business rules (cases 12, 13, 14)', () => {
  it('case 12: Cancelled stage forces Status/Completion to Not Applicable and clears Delay Reason', () => {
    const state = buildInitialState();
    const q3 = state.quarterlyUpdates.find((u) => u.quarter === ACTIVE_QUARTER)!;
    const values = formValuesFrom(q3, {
      projectStage: 'Cancelled',
      cancellationReason: 'Funding withdrawn',
      projectStatus: 'Delayed',
      delayReason: 'Should be cleared',
    });
    const next = saveDraft(state, q3.id, developer, values);
    const updated = next.quarterlyUpdates.find((u) => u.id === q3.id)!;
    expect(updated.projectStatus).toBe('Not Applicable');
    expect(updated.projectCompletion).toBe('Not Applicable');
    expect(updated.delayReason).toBe('Not Applicable');
    expect(updated.cancellationReason).toBe('Funding withdrawn');
  });

  it('case 13: Delay Reason only applies when Project Status is Delayed', () => {
    const state = buildInitialState();
    const q3 = state.quarterlyUpdates.find((u) => u.quarter === ACTIVE_QUARTER)!;
    const delayedValues = formValuesFrom(q3, { projectStatus: 'Delayed', delayReason: 'Permit delay' });
    const delayedNext = saveDraft(state, q3.id, developer, delayedValues);
    expect(delayedNext.quarterlyUpdates.find((u) => u.id === q3.id)!.delayReason).toBe('Permit delay');

    const onTrackValues = formValuesFrom(q3, { projectStatus: 'On track', delayReason: '' });
    const onTrackNext = saveDraft(state, q3.id, developer, onTrackValues);
    expect(onTrackNext.quarterlyUpdates.find((u) => u.id === q3.id)!.delayReason).toBe('Not Applicable');
  });

  it('case 14: Cancellation Reason is normalized and required for Cancelled (enforced at form-validation layer)', () => {
    const state = buildInitialState();
    const q3 = state.quarterlyUpdates.find((u) => u.quarter === ACTIVE_QUARTER)!;
    const values = formValuesFrom(q3, { projectStage: 'Cancelled', cancellationReason: 'Not applicable' });
    const next = saveDraft(state, q3.id, developer, values);
    // Normalizes casing variants to the single canonical display value.
    expect(next.quarterlyUpdates.find((u) => u.id === q3.id)!.cancellationReason).toBe('Not Applicable');
  });
});

describe('Draft -> Submitted -> Approved / Returned workflow (cases 17-22)', () => {
  it('case 17: Save as Draft works and keeps status Draft', () => {
    const state = buildInitialState();
    const q3 = state.quarterlyUpdates.find((u) => u.quarter === ACTIVE_QUARTER)!;
    const next = saveDraft(state, q3.id, developer, formValuesFrom(q3, { hotelName: 'Draft Edit' }));
    const updated = next.quarterlyUpdates.find((u) => u.id === q3.id)!;
    expect(updated.status).toBe('Draft');
    expect(updated.hotelName).toBe('Draft Edit');
  });

  it('case 18: Submitted records become locked and read-only', () => {
    const state = buildInitialState();
    const q3 = state.quarterlyUpdates.find((u) => u.quarter === ACTIVE_QUARTER)!;
    const next = submitForReview(state, q3.id, developer, formValuesFrom(q3));
    const updated = next.quarterlyUpdates.find((u) => u.id === q3.id)!;
    expect(updated.status).toBe('Submitted');
    expect(updated.locked).toBe(true);
    expect(isEditable(updated)).toBe(false);
    expect(() => saveDraft(next, q3.id, developer, formValuesFrom(updated))).toThrow();
  });

  it('case 19: PMO can return a record only with mandatory comments', () => {
    const state = buildInitialState();
    const q3 = state.quarterlyUpdates.find((u) => u.quarter === ACTIVE_QUARTER)!;
    const submitted = submitForReview(state, q3.id, developer, formValuesFrom(q3));
    expect(() => returnForCorrection(submitted, q3.id, pmo, '')).toThrow();
    expect(() => returnForCorrection(submitted, q3.id, pmo, '   ')).toThrow();
    const returned = returnForCorrection(submitted, q3.id, pmo, 'Please fix the district.');
    const updated = returned.quarterlyUpdates.find((u) => u.id === q3.id)!;
    expect(updated.status).toBe('ReturnedForCorrection');
    expect(updated.reviewerComments).toBe('Please fix the district.');
  });

  it('case 20: Returned records become editable again', () => {
    const state = buildInitialState();
    const q3 = state.quarterlyUpdates.find((u) => u.quarter === ACTIVE_QUARTER)!;
    const submitted = submitForReview(state, q3.id, developer, formValuesFrom(q3));
    const returned = returnForCorrection(submitted, q3.id, pmo, 'Fix required.');
    const updated = returned.quarterlyUpdates.find((u) => u.id === q3.id)!;
    expect(updated.locked).toBe(false);
    expect(isEditable(updated)).toBe(true);
    const edited = saveDraft(returned, q3.id, developer, formValuesFrom(updated, { hotelName: 'Corrected Name' }));
    expect(edited.quarterlyUpdates.find((u) => u.id === q3.id)!.hotelName).toBe('Corrected Name');
  });

  it('case 21: PMO can approve a Submitted record', () => {
    const state = buildInitialState();
    const q3 = state.quarterlyUpdates.find((u) => u.quarter === ACTIVE_QUARTER)!;
    const submitted = submitForReview(state, q3.id, developer, formValuesFrom(q3));
    const approved = approveRecord(submitted, q3.id, pmo);
    const updated = approved.quarterlyUpdates.find((u) => u.id === q3.id)!;
    expect(updated.status).toBe('Approved');
    expect(updated.reviewerName).toBe('Tourism PMO Reviewer');
    expect(updated.reviewedAt).toBeTruthy();
  });

  it('rejects approving a record that is not Submitted', () => {
    const state = buildInitialState();
    const q3 = state.quarterlyUpdates.find((u) => u.quarter === ACTIVE_QUARTER)!;
    expect(() => approveRecord(state, q3.id, pmo)).toThrow();
  });

  it('case 22: Approved records remain locked and cannot be edited', () => {
    const state = buildInitialState();
    const q3 = state.quarterlyUpdates.find((u) => u.quarter === ACTIVE_QUARTER)!;
    const submitted = submitForReview(state, q3.id, developer, formValuesFrom(q3));
    const approved = approveRecord(submitted, q3.id, pmo);
    const updated = approved.quarterlyUpdates.find((u) => u.id === q3.id)!;
    expect(updated.locked).toBe(true);
    expect(isEditable(updated)).toBe(false);
    expect(() => saveDraft(approved, q3.id, developer, formValuesFrom(updated))).toThrow();
  });
});

describe('Q2 baseline sanity', () => {
  it('Q2-2026 records are seeded as Approved and locked', () => {
    const state = buildInitialState();
    const q2Records = state.quarterlyUpdates.filter((u) => u.quarter === BASELINE_QUARTER);
    expect(q2Records.length).toBe(6);
    expect(q2Records.every((r) => r.status === 'Approved' && r.locked)).toBe(true);
  });
});

import type { AppState, AuditLogEntry, ChangedField, HotelProject, QuarterlyUpdate, User } from '../data/types';
import { generateId } from '../lib/id';
import { deriveLocationLink, deriveOpeningQuarter, normalizeNotApplicable } from '../lib/derive';
import type { ProjectFormValues } from '../lib/validation';

export const ACTIVE_QUARTER = 'Q3-2026';
export const BASELINE_QUARTER = 'Q2-2026';

const DIFF_FIELDS: (keyof QuarterlyUpdate)[] = [
  'hotelName', 'city', 'district', 'tourismZone',
  'star', 'hotelType', 'rooms',
  'openingMonth', 'openingQuarter', 'openingYear',
  'projectStage', 'projectStatus', 'projectCompletion', 'cancellationReason', 'delayReason',
  'latitude', 'longitude', 'plotNumber', 'sectorDetails',
  'contactNumber',
];

export function computeChangedFields(previous: QuarterlyUpdate | undefined, current: QuarterlyUpdate): ChangedField[] {
  if (!previous) return [];
  const changes: ChangedField[] = [];
  for (const field of DIFF_FIELDS) {
    if (previous[field] !== current[field]) {
      changes.push({ field, oldValue: previous[field], newValue: current[field] });
    }
  }
  return changes;
}

/** Ownership-validating lookup — the ONLY way routes/components should fetch a single record. */
export function getOwnedQuarterlyUpdate(state: AppState, quarterlyUpdateId: string, developerId: string): QuarterlyUpdate | null {
  const record = state.quarterlyUpdates.find((u) => u.id === quarterlyUpdateId);
  if (!record) return null;
  if (record.developerId !== developerId) return null;
  return record;
}

export function getQuarterlyUpdateById(state: AppState, quarterlyUpdateId: string): QuarterlyUpdate | null {
  return state.quarterlyUpdates.find((u) => u.id === quarterlyUpdateId) ?? null;
}

export function listDeveloperUpdatesForQuarter(state: AppState, developerId: string, quarter: string): QuarterlyUpdate[] {
  return state.quarterlyUpdates.filter((u) => u.developerId === developerId && u.quarter === quarter);
}

function applyFormValues(update: QuarterlyUpdate, values: ProjectFormValues): QuarterlyUpdate {
  const isCancelled = values.projectStage === 'Cancelled';
  const openingQuarter = deriveOpeningQuarter(values.openingMonth);
  const latitude = Number(values.latitude);
  const longitude = Number(values.longitude);

  return {
    ...update,
    hotelName: values.hotelName.trim(),
    city: values.city,
    district: values.district,
    tourismZone: values.tourismZone,
    star: values.star,
    hotelType: values.hotelType,
    rooms: Number(values.rooms),
    openingMonth: values.openingMonth,
    openingQuarter,
    openingYear: /^\d+$/.test(values.openingYear) ? Number(values.openingYear) : values.openingYear,
    projectStage: values.projectStage,
    projectStatus: isCancelled ? 'Not Applicable' : values.projectStatus,
    projectCompletion: isCancelled ? 'Not Applicable' : values.projectCompletion,
    cancellationReason: isCancelled ? normalizeNotApplicable(values.cancellationReason) : 'Not Applicable',
    delayReason: !isCancelled && values.projectStatus === 'Delayed' ? normalizeNotApplicable(values.delayReason) : 'Not Applicable',
    latitude,
    longitude,
    locationLink: deriveLocationLink(latitude, longitude),
    plotNumber: values.plotNumber.trim(),
    sectorDetails: values.sectorDetails.trim(),
    contactNumber: values.contactNumber.trim(),
  };
}

function appendAudit(state: AppState, entry: AuditLogEntry): AppState {
  return { ...state, auditLog: [...state.auditLog, entry] };
}

function makeAuditEntry(
  update: QuarterlyUpdate,
  action: AuditLogEntry['action'],
  actor: User,
  extra: Partial<AuditLogEntry> = {},
): AuditLogEntry {
  return {
    id: generateId('AUDIT'),
    quarterlyUpdateId: update.id,
    hotelProjectId: update.hotelProjectId,
    projectId: update.hotelProjectId,
    developerId: update.developerId,
    quarter: update.quarter,
    action,
    actorUserId: actor.id,
    actorRole: actor.role,
    actorName: actor.displayName,
    timestamp: new Date().toISOString(),
    status: update.status,
    versionNumber: update.versionNumber,
    previousApprovedRecordId: update.previousQuarterUpdateId,
    ...extra,
  };
}

function replaceUpdate(state: AppState, updated: QuarterlyUpdate): AppState {
  return {
    ...state,
    quarterlyUpdates: state.quarterlyUpdates.map((u) => (u.id === updated.id ? updated : u)),
  };
}

export function isEditable(update: QuarterlyUpdate): boolean {
  return !update.locked && (update.status === 'Draft' || update.status === 'ReturnedForCorrection');
}

/** Creates a brand-new hotel project + its first Q3-2026 Draft quarterly record. */
export function createNewProject(
  state: AppState,
  developer: User,
  values: ProjectFormValues,
): { state: AppState; update: QuarterlyUpdate } {
  if (developer.role !== 'developer' || !developer.developerId) {
    throw new Error('Only a developer account may add a new project.');
  }
  const projectId = generateId('PROJ-EAGLE');
  const project: HotelProject = {
    id: projectId,
    developerId: developer.developerId,
    ownerName: developer.organisationName ?? developer.displayName,
    createdAt: new Date().toISOString(),
  };

  const now = new Date().toISOString();
  let update: QuarterlyUpdate = applyFormValues(
    {
      id: generateId('QREC-Q3-2026'),
      hotelProjectId: projectId,
      developerId: developer.developerId,
      quarter: ACTIVE_QUARTER,
      isNewProject: true,
      hotelName: '',
      ownerName: project.ownerName,
      city: '', district: '', tourismZone: '',
      star: '', hotelType: '', rooms: 0,
      openingMonth: '', openingQuarter: 'TBC', openingYear: '',
      projectStage: '', projectStatus: '', projectCompletion: '',
      cancellationReason: 'Not Applicable', delayReason: 'Not Applicable',
      latitude: 0, longitude: 0, locationLink: '',
      plotNumber: '', sectorDetails: '', contactNumber: '',
      status: 'Draft',
      locked: false,
      versionNumber: 1,
      createdBy: developer.displayName,
      createdAt: now,
      updatedBy: developer.displayName,
      updatedAt: now,
    },
    values,
  );

  let nextState: AppState = {
    ...state,
    hotelProjects: [...state.hotelProjects, project],
    quarterlyUpdates: [...state.quarterlyUpdates, update],
  };
  nextState = appendAudit(nextState, makeAuditEntry(update, 'Created', developer, { comment: 'New project added for Q3-2026.' }));
  return { state: nextState, update };
}

export function saveDraft(state: AppState, quarterlyUpdateId: string, developer: User, values: ProjectFormValues): AppState {
  const existing = getOwnedQuarterlyUpdate(state, quarterlyUpdateId, developer.developerId ?? '');
  if (!existing) throw new Error('Project not found for this developer.');
  if (!isEditable(existing)) throw new Error('This record is not editable in its current status.');

  const updated: QuarterlyUpdate = {
    ...applyFormValues(existing, values),
    updatedBy: developer.displayName,
    updatedAt: new Date().toISOString(),
  };
  let nextState = replaceUpdate(state, updated);
  nextState = appendAudit(nextState, makeAuditEntry(updated, 'SavedDraft', developer));
  return nextState;
}

export function submitForReview(state: AppState, quarterlyUpdateId: string, developer: User, values: ProjectFormValues): AppState {
  const existing = getOwnedQuarterlyUpdate(state, quarterlyUpdateId, developer.developerId ?? '');
  if (!existing) throw new Error('Project not found for this developer.');
  if (!isEditable(existing)) throw new Error('This record is not editable in its current status.');

  const now = new Date().toISOString();
  const withValues = applyFormValues(existing, values);
  const previous = existing.previousQuarterUpdateId
    ? getQuarterlyUpdateById(state, existing.previousQuarterUpdateId) ?? undefined
    : undefined;

  const updated: QuarterlyUpdate = {
    ...withValues,
    status: 'Submitted',
    locked: true,
    updatedBy: developer.displayName,
    updatedAt: now,
    submittedBy: developer.displayName,
    submittedAt: now,
    reviewerComments: undefined,
    changedFields: computeChangedFields(previous, withValues),
  };

  let nextState = replaceUpdate(state, updated);
  nextState = appendAudit(nextState, makeAuditEntry(updated, 'Submitted', developer, { fieldChanges: updated.changedFields }));
  return nextState;
}

export function approveRecord(state: AppState, quarterlyUpdateId: string, reviewer: User): AppState {
  const existing = getQuarterlyUpdateById(state, quarterlyUpdateId);
  if (!existing) throw new Error('Record not found.');
  if (existing.status !== 'Submitted') throw new Error('Only Submitted records can be approved.');

  const now = new Date().toISOString();
  const updated: QuarterlyUpdate = {
    ...existing,
    status: 'Approved',
    locked: true,
    versionNumber: existing.versionNumber + 1,
    reviewerId: reviewer.id,
    reviewerName: reviewer.displayName,
    reviewedAt: now,
    updatedBy: reviewer.displayName,
    updatedAt: now,
  };
  let nextState = replaceUpdate(state, updated);
  nextState = appendAudit(nextState, makeAuditEntry(updated, 'Approved', reviewer));
  return nextState;
}

export function returnForCorrection(state: AppState, quarterlyUpdateId: string, reviewer: User, comment: string): AppState {
  if (!comment || comment.trim() === '') {
    throw new Error('Reviewer comments are mandatory when returning a record for correction.');
  }
  const existing = getQuarterlyUpdateById(state, quarterlyUpdateId);
  if (!existing) throw new Error('Record not found.');
  if (existing.status !== 'Submitted') throw new Error('Only Submitted records can be returned for correction.');

  const now = new Date().toISOString();
  const updated: QuarterlyUpdate = {
    ...existing,
    status: 'ReturnedForCorrection',
    locked: false,
    reviewerId: reviewer.id,
    reviewerName: reviewer.displayName,
    reviewedAt: now,
    reviewerComments: comment.trim(),
    updatedBy: reviewer.displayName,
    updatedAt: now,
  };
  let nextState = replaceUpdate(state, updated);
  nextState = appendAudit(nextState, makeAuditEntry(updated, 'Returned', reviewer, { comment: comment.trim() }));
  return nextState;
}

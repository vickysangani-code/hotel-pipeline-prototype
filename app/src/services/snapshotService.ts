import type { AppState, AuditLogEntry, QuarterlySnapshot, QuarterlyUpdate, User } from '../data/types';
import { generateId } from '../lib/id';
import { toSnapshotRecord } from './seedState';

export interface FinalizationCheck {
  canFinalize: boolean;
  totalRecords: number;
  blockingRecords: QuarterlyUpdate[];
}

/**
 * A quarter can only be finalized once every active record in it is
 * Approved — no Draft, Submitted, or ReturnedForCorrection records may
 * remain, including newly added projects.
 */
export function checkQuarterFinalization(state: AppState, quarter: string): FinalizationCheck {
  const records = state.quarterlyUpdates.filter((u) => u.quarter === quarter);
  const blockingRecords = records.filter((u) => u.status !== 'Approved');
  return {
    canFinalize: records.length > 0 && blockingRecords.length === 0,
    totalRecords: records.length,
    blockingRecords,
  };
}

function organisationNameFor(state: AppState, developerId: string): string {
  const user = state.users.find((u) => u.developerId === developerId);
  return user?.organisationName ?? developerId;
}

export function isQuarterFinalized(state: AppState, quarter: string): boolean {
  return state.snapshots.some((s) => s.quarter === quarter && s.isFinalized && !s.isSimulated);
}

export function getSnapshot(state: AppState, quarter: string): QuarterlySnapshot | undefined {
  return state.snapshots.find((s) => s.quarter === quarter);
}

/** Tourism PMO action: "Finalize Q3 2026 Quarter" — creates one immutable, locked snapshot. */
export function finalizeQuarter(state: AppState, quarter: string, reviewer: User): AppState {
  if (reviewer.role !== 'tourism_pmo') {
    throw new Error('Only Tourism PMO may finalize a quarter.');
  }
  if (isQuarterFinalized(state, quarter)) {
    throw new Error(`${quarter} has already been finalized. Previous approved snapshots are never overwritten.`);
  }
  const check = checkQuarterFinalization(state, quarter);
  if (!check.canFinalize) {
    throw new Error(
      `Cannot finalize ${quarter}: ${check.blockingRecords.length} record(s) are not yet Approved.`,
    );
  }

  const now = new Date().toISOString();
  const records = state.quarterlyUpdates.filter((u) => u.quarter === quarter);

  const finalizedUpdates = records.map((u) => ({
    ...u,
    finalizedBy: reviewer.displayName,
    finalizedAt: now,
  }));

  const snapshot: QuarterlySnapshot = {
    id: generateId(`SNAP-${quarter}`),
    quarter,
    isSimulated: false,
    isFinalized: true,
    finalizedBy: reviewer.displayName,
    finalizedAt: now,
    createdAt: now,
    records: finalizedUpdates.map((u) => toSnapshotRecord(u, organisationNameFor(state, u.developerId))),
  };

  const auditEntries: AuditLogEntry[] = finalizedUpdates.map((u) => ({
    id: generateId('AUDIT'),
    quarterlyUpdateId: u.id,
    hotelProjectId: u.hotelProjectId,
    projectId: u.hotelProjectId,
    developerId: u.developerId,
    quarter: u.quarter,
    action: 'QuarterFinalized',
    actorUserId: reviewer.id,
    actorRole: reviewer.role,
    actorName: reviewer.displayName,
    timestamp: now,
    comment: `${quarter} finalized by Tourism PMO. Approved record locked into the immutable ${quarter} snapshot.`,
    status: u.status,
    versionNumber: u.versionNumber,
  }));

  return {
    ...state,
    quarterlyUpdates: state.quarterlyUpdates.map((u) => finalizedUpdates.find((f) => f.id === u.id) ?? u),
    snapshots: [...state.snapshots, snapshot],
    auditLog: [...state.auditLog, ...auditEntries],
  };
}

/**
 * Generates the read-only simulated Q4-2026 baseline strictly from the
 * finalized Q3-2026 snapshot. Never runs against a partial/unfinalized set
 * of approvals, and never overwrites a snapshot that already exists.
 */
export function generateSimulatedNextBaseline(
  state: AppState,
  sourceQuarter: string,
  nextQuarterLabel: string,
  reviewer: User,
): AppState {
  if (reviewer.role !== 'tourism_pmo') {
    throw new Error('Only Tourism PMO may generate the simulated baseline.');
  }
  const sourceSnapshot = state.snapshots.find((s) => s.quarter === sourceQuarter && s.isFinalized && !s.isSimulated);
  if (!sourceSnapshot) {
    throw new Error(`${sourceQuarter} must be finalized before the ${nextQuarterLabel} baseline can be generated.`);
  }
  const alreadyGenerated = state.snapshots.find(
    (s) => s.isSimulated && s.generatedFromSnapshotId === sourceSnapshot.id,
  );
  if (alreadyGenerated) {
    return state; // idempotent — never duplicate or overwrite an existing simulated snapshot
  }

  const now = new Date().toISOString();
  const nextRecords = sourceSnapshot.records.map((r) => ({
    ...r,
    quarter: nextQuarterLabel,
  }));

  const snapshot: QuarterlySnapshot = {
    id: generateId(`SNAP-${nextQuarterLabel}`),
    quarter: nextQuarterLabel,
    isSimulated: true,
    isFinalized: true,
    finalizedBy: reviewer.displayName,
    finalizedAt: now,
    generatedFromSnapshotId: sourceSnapshot.id,
    createdAt: now,
    records: nextRecords,
  };

  const auditEntries: AuditLogEntry[] = sourceSnapshot.records.map((r) => ({
    id: generateId('AUDIT'),
    quarterlyUpdateId: r.quarterlyUpdateId,
    hotelProjectId: r.hotelProjectId,
    projectId: r.projectId,
    developerId: r.developerId,
    quarter: nextQuarterLabel,
    action: 'SnapshotGenerated',
    actorUserId: reviewer.id,
    actorRole: reviewer.role,
    actorName: reviewer.displayName,
    timestamp: now,
    comment: `Simulated ${nextQuarterLabel} baseline generated from the finalized ${sourceQuarter} snapshot.`,
    status: 'Approved',
    versionNumber: r.versionNumber,
  }));

  return {
    ...state,
    snapshots: [...state.snapshots, snapshot],
    auditLog: [...state.auditLog, ...auditEntries],
  };
}

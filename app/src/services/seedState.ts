import type { AppState, AuditLogEntry, HotelProject, QuarterlySnapshot, QuarterlySnapshotRecord, QuarterlyUpdate } from '../data/types';
import { baselineQ2_2026 } from '../data/seed/baselineQ2_2026';
import { seedUsers } from '../data/seed/users';
import { generateId } from '../lib/id';
import { deriveLocationLink, deriveOpeningQuarter } from '../lib/derive';

export const SCHEMA_VERSION = 1;
export const EAGLE_HILLS_DEVELOPER_ID = 'DEV-EAGLE-HILLS-001';
const BASELINE_TIMESTAMP = '2026-05-15T09:00:00.000Z'; // fictional Q2-2026 approval date
const SYSTEM_ACTOR = 'System — Baseline Import';

/**
 * Builds the initial application state fresh from the extracted workbook
 * seed data: the Q2-2026 baseline is imported as already-Approved records,
 * and Q3-2026 is initialized as editable Draft copies linked back to them.
 */
export function buildInitialState(): AppState {
  const hotelProjects: HotelProject[] = [];
  const quarterlyUpdates: QuarterlyUpdate[] = [];
  const auditLog: AuditLogEntry[] = [];
  const q2SnapshotRecords: QuarterlySnapshotRecord[] = [];

  for (const rec of baselineQ2_2026) {
    const projectId = generateId('PROJ-EAGLE');

    const project: HotelProject = {
      id: projectId,
      developerId: EAGLE_HILLS_DEVELOPER_ID,
      ownerName: rec.ownerName,
      createdAt: BASELINE_TIMESTAMP,
    };
    hotelProjects.push(project);

    const sharedFields = {
      hotelName: rec.hotelName,
      ownerName: rec.ownerName,
      city: rec.city,
      district: rec.district,
      tourismZone: rec.tourismZone,
      star: rec.star,
      hotelType: rec.hotelType,
      rooms: rec.rooms,
      openingMonth: rec.openingMonth,
      openingQuarter: deriveOpeningQuarter(rec.openingMonth),
      openingYear: rec.openingYear,
      projectStage: rec.projectStage,
      projectStatus: rec.projectStatus,
      projectCompletion: rec.projectCompletion,
      cancellationReason: rec.cancellationReason,
      delayReason: rec.delayReason,
      latitude: rec.latitude,
      longitude: rec.longitude,
      locationLink: deriveLocationLink(rec.latitude, rec.longitude),
      plotNumber: rec.plotNumber,
      sectorDetails: rec.sectorDetails,
      contactNumber: rec.contactNumber,
    };

    const q2Id = generateId('QREC-Q2-2026');
    const q2Update: QuarterlyUpdate = {
      id: q2Id,
      hotelProjectId: projectId,
      developerId: EAGLE_HILLS_DEVELOPER_ID,
      quarter: 'Q2-2026',
      isNewProject: false,
      ...sharedFields,
      status: 'Approved',
      locked: true,
      versionNumber: 1,
      createdBy: SYSTEM_ACTOR,
      createdAt: BASELINE_TIMESTAMP,
      updatedBy: SYSTEM_ACTOR,
      updatedAt: BASELINE_TIMESTAMP,
      submittedBy: SYSTEM_ACTOR,
      submittedAt: BASELINE_TIMESTAMP,
      reviewerId: 'USER-TOURISMPMO',
      reviewerName: 'Tourism PMO Reviewer',
      reviewedAt: BASELINE_TIMESTAMP,
      reviewerComments: 'Approved Q2-2026 baseline import (sanitized prototype data).',
      finalizedBy: 'Tourism PMO Reviewer',
      finalizedAt: BASELINE_TIMESTAMP,
    };
    quarterlyUpdates.push(q2Update);

    auditLog.push({
      id: generateId('AUDIT'),
      quarterlyUpdateId: q2Id,
      hotelProjectId: projectId,
      projectId,
      developerId: EAGLE_HILLS_DEVELOPER_ID,
      quarter: 'Q2-2026',
      action: 'Approved',
      actorUserId: 'SYSTEM',
      actorRole: 'tourism_pmo',
      actorName: SYSTEM_ACTOR,
      timestamp: BASELINE_TIMESTAMP,
      comment: 'Approved Q2-2026 baseline import (sanitized prototype data).',
      status: 'Approved',
      versionNumber: 1,
    });

    q2SnapshotRecords.push(toSnapshotRecord(q2Update, 'Eagle Hills'));

    // Q3-2026 starts as an editable Draft copy of the approved Q2 record.
    const q3Id = generateId('QREC-Q3-2026');
    const q3Update: QuarterlyUpdate = {
      id: q3Id,
      hotelProjectId: projectId,
      developerId: EAGLE_HILLS_DEVELOPER_ID,
      quarter: 'Q3-2026',
      isNewProject: false,
      ...sharedFields,
      status: 'Draft',
      locked: false,
      versionNumber: 1,
      createdBy: SYSTEM_ACTOR,
      createdAt: BASELINE_TIMESTAMP,
      updatedBy: SYSTEM_ACTOR,
      updatedAt: BASELINE_TIMESTAMP,
      previousQuarterUpdateId: q2Id,
    };
    quarterlyUpdates.push(q3Update);

    auditLog.push({
      id: generateId('AUDIT'),
      quarterlyUpdateId: q3Id,
      hotelProjectId: projectId,
      projectId,
      developerId: EAGLE_HILLS_DEVELOPER_ID,
      quarter: 'Q3-2026',
      action: 'Created',
      actorUserId: 'SYSTEM',
      actorRole: 'tourism_pmo',
      actorName: SYSTEM_ACTOR,
      timestamp: BASELINE_TIMESTAMP,
      comment: 'Q3-2026 cycle opened: initialized as a copy of the approved Q2-2026 record.',
      status: 'Draft',
      versionNumber: 1,
      previousApprovedRecordId: q2Id,
    });
  }

  const q2Snapshot: QuarterlySnapshot = {
    id: generateId('SNAP-Q2-2026'),
    quarter: 'Q2-2026',
    isSimulated: false,
    isFinalized: true,
    finalizedBy: 'Tourism PMO Reviewer',
    finalizedAt: BASELINE_TIMESTAMP,
    createdAt: BASELINE_TIMESTAMP,
    records: q2SnapshotRecords,
  };

  return {
    users: seedUsers.map((u) => ({ ...u })),
    hotelProjects,
    quarterlyUpdates,
    auditLog,
    snapshots: [q2Snapshot],
    schemaVersion: SCHEMA_VERSION,
  };
}

export function toSnapshotRecord(
  update: QuarterlyUpdate,
  developerOrganisation: string,
): QuarterlySnapshotRecord {
  return {
    quarterlyUpdateId: update.id,
    hotelProjectId: update.hotelProjectId,
    projectId: update.hotelProjectId,
    quarterlyRecordId: update.id,
    developerId: update.developerId,
    developerOrganisation,
    quarter: update.quarter,
    hotelName: update.hotelName,
    ownerName: update.ownerName,
    city: update.city,
    district: update.district,
    tourismZone: update.tourismZone,
    star: update.star,
    hotelType: update.hotelType,
    rooms: update.rooms,
    plotNumber: update.plotNumber,
    sectorDetails: update.sectorDetails,
    contactNumber: update.contactNumber,
    latitude: update.latitude,
    longitude: update.longitude,
    locationLink: update.locationLink,
    openingMonth: update.openingMonth,
    openingQuarter: update.openingQuarter,
    openingYear: update.openingYear,
    projectStage: update.projectStage,
    projectStatus: update.projectStatus,
    projectCompletion: update.projectCompletion,
    cancellationReason: update.cancellationReason,
    delayReason: update.delayReason,
    isNewProject: update.isNewProject,
    submissionStatus: update.status,
    submittedBy: update.submittedBy,
    submittedAt: update.submittedAt,
    reviewedBy: update.reviewerName,
    reviewedAt: update.reviewedAt,
    finalizedBy: update.finalizedBy,
    finalizedAt: update.finalizedAt,
    reviewerComments: update.reviewerComments,
    versionNumber: update.versionNumber,
    previousApprovedRecordId: update.previousQuarterUpdateId,
  };
}

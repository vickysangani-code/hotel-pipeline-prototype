// Core domain types for the Hotel Pipeline Quarterly Update Portal prototype.
// All data is sanitized demonstration data — see PROTOTYPE_LIMITATIONS.md.

export type Role = 'developer' | 'tourism_pmo';

export interface User {
  id: string;
  username: string;
  password: string; // Demo-only plaintext credential. Never do this in production.
  role: Role;
  developerId?: string;
  organisationName?: string;
  displayName: string;
}

export type SubmissionStatus = 'Draft' | 'Submitted' | 'ReturnedForCorrection' | 'Approved';

export interface ListOptions {
  update: string[];
  district: string[];
  tourismZone: string[];
  city: string[];
  star: string[];
  hotelType: string[];
  month: string[];
  quarter: string[];
  year: (number | string)[];
  projectStage: string[];
  projectStatus: string[];
  projectCompletion: string[];
  zoneShortName: string[];
}

export interface BaselineRecord {
  no: number;
  hotelName: string;
  ownerName: string;
  city: string;
  district: string;
  tourismZone: string;
  star: string;
  hotelType: string;
  rooms: number;
  openingMonth: string;
  openingQuarter: string;
  openingYear: number;
  projectStage: string;
  projectStatus: string;
  projectCompletion: string;
  cancellationReason: string;
  delayReason: string;
  contactNumber: string;
  plotNumber: string;
  sectorDetails: string;
  latitude: number;
  longitude: number;
}

// The stable "master" hotel identity — persists across quarters. Deliberately
// minimal: every field that can be edited quarter-to-quarter lives on
// QuarterlyUpdate instead, so an approved/locked prior-quarter record can
// never be mutated by editing a later quarter. HotelProject only anchors the
// same physical hotel's records together across quarters.
export interface HotelProject {
  id: string; // stable Project ID, e.g. "PROJ-EAGLE-0001"
  developerId: string;
  ownerName: string; // denormalized from developer profile, read-only in UI
  createdAt: string;
}

export interface ChangedField {
  field: string;
  oldValue: unknown;
  newValue: unknown;
}

// The per-quarter reporting/workflow record.
export interface QuarterlyUpdate {
  id: string; // stable Quarterly Record ID, e.g. "QREC-Q3-2026-0001"
  hotelProjectId: string;
  developerId: string;
  quarter: string; // "Q2-2026", "Q3-2026", ...
  isNewProject: boolean;

  // Property Information
  hotelName: string;
  ownerName: string; // denormalized from developer profile, read-only in UI
  city: string;
  district: string;
  tourismZone: string;

  // Classification and Inventory
  star: string;
  hotelType: string;
  rooms: number;

  // Opening Timeline
  openingMonth: string;
  openingQuarter: string; // derived, read-only
  openingYear: number | string;

  // Project Progress
  projectStage: string;
  projectStatus: string;
  projectCompletion: string;
  cancellationReason: string;
  delayReason: string;

  // Location
  latitude: number;
  longitude: number;
  locationLink: string; // derived from latitude/longitude
  plotNumber: string;
  sectorDetails: string;

  // Developer Contact
  contactNumber: string;

  status: SubmissionStatus;
  locked: boolean;
  versionNumber: number;

  createdBy: string;
  createdAt: string;
  updatedBy: string;
  updatedAt: string;

  submittedBy?: string;
  submittedAt?: string;

  reviewerId?: string;
  reviewerName?: string;
  reviewedAt?: string;
  reviewerComments?: string;

  finalizedBy?: string;
  finalizedAt?: string;

  previousQuarterUpdateId?: string; // link to the record it was copied from
  changedFields?: ChangedField[]; // computed diff vs previous quarter, cached at submission time
}

export type AuditAction =
  | 'Created'
  | 'SavedDraft'
  | 'Submitted'
  | 'Approved'
  | 'Returned'
  | 'Edited'
  | 'QuarterFinalized'
  | 'SnapshotGenerated';

export interface AuditLogEntry {
  id: string;
  quarterlyUpdateId: string;
  hotelProjectId: string;
  projectId: string;
  developerId: string;
  quarter: string;
  action: AuditAction;
  actorUserId: string;
  actorRole: Role;
  actorName: string;
  timestamp: string;
  comment?: string;
  fieldChanges?: ChangedField[];
  status: SubmissionStatus;
  versionNumber: number;
  previousApprovedRecordId?: string;
}

// A frozen, immutable snapshot of approved records for one quarter.
export interface QuarterlySnapshotRecord {
  quarterlyUpdateId: string;
  hotelProjectId: string;
  projectId: string;
  quarterlyRecordId: string;
  developerId: string;
  developerOrganisation: string;
  quarter: string;
  hotelName: string;
  ownerName: string;
  city: string;
  district: string;
  tourismZone: string;
  star: string;
  hotelType: string;
  rooms: number;
  plotNumber: string;
  sectorDetails: string;
  contactNumber: string;
  latitude: number;
  longitude: number;
  locationLink: string;
  openingMonth: string;
  openingQuarter: string;
  openingYear: number | string;
  projectStage: string;
  projectStatus: string;
  projectCompletion: string;
  cancellationReason: string;
  delayReason: string;
  isNewProject: boolean;
  submissionStatus: SubmissionStatus;
  submittedBy?: string;
  submittedAt?: string;
  reviewedBy?: string;
  reviewedAt?: string;
  finalizedBy?: string;
  finalizedAt?: string;
  reviewerComments?: string;
  versionNumber: number;
  previousApprovedRecordId?: string;
}

export interface QuarterlySnapshot {
  id: string;
  quarter: string;
  isSimulated: boolean;
  isFinalized: boolean;
  finalizedBy?: string;
  finalizedAt?: string;
  generatedFromSnapshotId?: string;
  createdAt: string;
  records: QuarterlySnapshotRecord[];
}

// The entire prototype's persisted state shape (localStorage).
export interface AppState {
  users: User[];
  hotelProjects: HotelProject[];
  quarterlyUpdates: QuarterlyUpdate[];
  auditLog: AuditLogEntry[];
  snapshots: QuarterlySnapshot[];
  schemaVersion: number;
}

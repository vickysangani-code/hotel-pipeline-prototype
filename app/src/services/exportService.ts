import type { QuarterlySnapshot, QuarterlySnapshotRecord } from '../data/types';

const EXPORT_COLUMNS: (keyof QuarterlySnapshotRecord)[] = [
  'developerId', 'developerOrganisation', 'quarter',
  'projectId', 'quarterlyRecordId',
  'hotelName', 'ownerName', 'city', 'district', 'tourismZone',
  'star', 'hotelType', 'rooms',
  'openingMonth', 'openingQuarter', 'openingYear',
  'projectStage', 'projectStatus', 'projectCompletion', 'cancellationReason', 'delayReason',
  'latitude', 'longitude', 'locationLink', 'plotNumber', 'sectorDetails', 'contactNumber',
  'isNewProject', 'submissionStatus',
  'submittedBy', 'submittedAt', 'reviewedBy', 'reviewedAt', 'finalizedBy', 'finalizedAt',
  'reviewerComments', 'versionNumber', 'previousApprovedRecordId',
];

function csvEscape(value: unknown): string {
  if (value === undefined || value === null) return '';
  const str = String(value);
  if (/[",\n]/.test(str)) return `"${str.replace(/"/g, '""')}"`;
  return str;
}

export function snapshotToCsv(snapshot: QuarterlySnapshot): string {
  const header = EXPORT_COLUMNS.join(',');
  const rows = snapshot.records.map((r) => EXPORT_COLUMNS.map((c) => csvEscape(r[c])).join(','));
  return [header, ...rows].join('\n');
}

export function snapshotToJson(snapshot: QuarterlySnapshot): string {
  return JSON.stringify(
    {
      quarter: snapshot.quarter,
      isSimulated: snapshot.isSimulated,
      finalizedBy: snapshot.finalizedBy,
      finalizedAt: snapshot.finalizedAt,
      exportedAt: new Date().toISOString(),
      recordCount: snapshot.records.length,
      records: snapshot.records,
    },
    null,
    2,
  );
}

export function downloadTextFile(filename: string, content: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

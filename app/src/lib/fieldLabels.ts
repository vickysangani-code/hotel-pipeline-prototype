export const FIELD_LABELS: Record<string, string> = {
  hotelName: 'Hotel Name',
  ownerName: 'Owner Name',
  city: 'City',
  district: 'District',
  tourismZone: 'Tourism Zone',
  star: 'Star Rating',
  hotelType: 'Hotel Type',
  rooms: 'Number of Rooms',
  openingMonth: 'Opening Month',
  openingQuarter: 'Opening Quarter',
  openingYear: 'Opening Year',
  projectStage: 'Project Stage',
  projectStatus: 'Project Status',
  projectCompletion: 'Project Completion',
  cancellationReason: 'Cancellation Reason',
  delayReason: 'Delay Reason',
  latitude: 'Latitude',
  longitude: 'Longitude',
  locationLink: 'Location Link',
  plotNumber: 'Plot Number',
  sectorDetails: 'Sector Details',
  contactNumber: 'Developer Contact Number',
};

export function fieldLabel(field: string): string {
  return FIELD_LABELS[field] ?? field;
}

export function formatValue(value: unknown): string {
  if (value === undefined || value === null || value === '') return '—';
  return String(value);
}

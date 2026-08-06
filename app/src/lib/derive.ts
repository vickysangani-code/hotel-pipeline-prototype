// Pure derivation helpers implementing the workbook-approved business rules.

const MONTH_TO_QUARTER: Record<string, string> = {
  Jan: 'Q1', Feb: 'Q1', Mar: 'Q1',
  Apr: 'Q2', May: 'Q2', Jun: 'Q2',
  Jul: 'Q3', Aug: 'Q3', Sep: 'Q3',
  Oct: 'Q4', Nov: 'Q4', Dec: 'Q4',
  TBC: 'TBC',
};

/** Opening Quarter must always be derived from Opening Month, never entered directly. */
export function deriveOpeningQuarter(openingMonth: string): string {
  return MONTH_TO_QUARTER[openingMonth] ?? 'TBC';
}

/**
 * Star Rating -> default Hotel Type.
 * 1-5 Star -> Hotel; Standard/Superior/Deluxe -> Hotel Apartment; TBC -> TBC.
 * The result is only a default: the developer may still change it to any
 * other workbook-approved Hotel Type value.
 */
export function defaultHotelTypeForStar(star: string): string {
  if (/^[1-5] Star$/.test(star)) return 'Hotel';
  if (['Standard', 'Superior', 'Deluxe'].includes(star)) return 'Hotel Apartment';
  return 'TBC';
}

/** Derived Google Maps link — no API key, just a plain query URL. */
export function deriveLocationLink(latitude: number, longitude: number): string {
  if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) return '';
  return `https://maps.google.com/?q=${latitude},${longitude}`;
}

/** Normalizes every casing/spelling variant of "not applicable" to one canonical display value. */
export function normalizeNotApplicable(value: string | undefined | null): string {
  if (value == null) return 'Not Applicable';
  const trimmed = value.trim();
  if (trimmed.toLowerCase() === 'not applicable') return 'Not Applicable';
  return trimmed;
}

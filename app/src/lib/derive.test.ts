import { describe, expect, it } from 'vitest';
import { defaultHotelTypeForStar, deriveLocationLink, deriveOpeningQuarter, normalizeNotApplicable } from './derive';

describe('deriveOpeningQuarter (case 9: every month)', () => {
  it.each([
    ['Jan', 'Q1'], ['Feb', 'Q1'], ['Mar', 'Q1'],
    ['Apr', 'Q2'], ['May', 'Q2'], ['Jun', 'Q2'],
    ['Jul', 'Q3'], ['Aug', 'Q3'], ['Sep', 'Q3'],
    ['Oct', 'Q4'], ['Nov', 'Q4'], ['Dec', 'Q4'],
    ['TBC', 'TBC'],
  ])('%s -> %s', (month, quarter) => {
    expect(deriveOpeningQuarter(month)).toBe(quarter);
  });
});

describe('defaultHotelTypeForStar (case 10)', () => {
  it.each(['1 Star', '2 Star', '3 Star', '4 Star', '5 Star'])('%s defaults to Hotel', (star) => {
    expect(defaultHotelTypeForStar(star)).toBe('Hotel');
  });
  it.each(['Standard', 'Superior', 'Deluxe'])('%s defaults to Hotel Apartment', (star) => {
    expect(defaultHotelTypeForStar(star)).toBe('Hotel Apartment');
  });
  it('TBC defaults to TBC', () => {
    expect(defaultHotelTypeForStar('TBC')).toBe('TBC');
  });
});

describe('deriveLocationLink', () => {
  it('builds a Google Maps query URL with no API key', () => {
    const link = deriveLocationLink(24.45, 54.28);
    expect(link).toBe('https://maps.google.com/?q=24.45,54.28');
    expect(link).not.toContain('key=');
  });
});

describe('normalizeNotApplicable', () => {
  it.each(['Not Applicable', 'not applicable', 'NOT APPLICABLE', ' Not applicable '])(
    'normalizes %j to the canonical form',
    (input) => {
      expect(normalizeNotApplicable(input)).toBe('Not Applicable');
    },
  );
  it('leaves other values untouched', () => {
    expect(normalizeNotApplicable('Contractor delay')).toBe('Contractor delay');
  });
});

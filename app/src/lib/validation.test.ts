import { describe, expect, it } from 'vitest';
import { validateLatitude, validateLongitude, validateProjectForm, validateRooms, type ProjectFormValues } from './validation';

describe('validateRooms (case 11)', () => {
  it('rejects empty', () => expect(validateRooms('')).not.toBeNull());
  it('rejects zero', () => expect(validateRooms('0')).not.toBeNull());
  it('rejects negative numbers', () => expect(validateRooms('-5')).not.toBeNull());
  it('rejects decimals', () => expect(validateRooms('12.5')).not.toBeNull());
  it('rejects letters', () => expect(validateRooms('abc')).not.toBeNull());
  it('accepts a positive whole number', () => expect(validateRooms('120')).toBeNull());
});

describe('validateLatitude / validateLongitude (case 15)', () => {
  it('accepts in-range latitude', () => expect(validateLatitude('24.45')).toBeNull());
  it('rejects latitude below -90', () => expect(validateLatitude('-91')).not.toBeNull());
  it('rejects latitude above 90', () => expect(validateLatitude('91')).not.toBeNull());
  it('accepts in-range longitude', () => expect(validateLongitude('54.28')).toBeNull());
  it('rejects longitude below -180', () => expect(validateLongitude('-181')).not.toBeNull());
  it('rejects longitude above 180', () => expect(validateLongitude('181')).not.toBeNull());
});

function baseValues(overrides: Partial<ProjectFormValues> = {}): ProjectFormValues {
  return {
    hotelName: 'Test Hotel', city: 'Abu Dhabi', district: 'AL LULU ISLAND', tourismZone: 'Others',
    star: '5 Star', hotelType: 'Hotel', rooms: '100',
    openingMonth: 'Dec', openingYear: '2030',
    projectStage: 'Design & Planning Stage', projectStatus: 'On track', projectCompletion: '0%',
    cancellationReason: '', delayReason: '',
    locationLink: '', latitude: '24.45', longitude: '54.28',
    plotNumber: 'PLOT-1', sectorDetails: 'Sector 1',
    contactNumber: '971 50 000 0000',
    ...overrides,
  };
}

describe('validateProjectForm (case 16: mandatory fields)', () => {
  it('passes for a fully valid form', () => {
    expect(validateProjectForm(baseValues())).toEqual([]);
  });

  it('flags missing mandatory fields', () => {
    const errors = validateProjectForm(baseValues({ hotelName: '', district: '' }));
    const fields = errors.map((e) => e.field);
    expect(fields).toContain('hotelName');
    expect(fields).toContain('district');
  });

  it('requires Cancellation Reason when Project Stage is Cancelled (case 14)', () => {
    const errors = validateProjectForm(baseValues({ projectStage: 'Cancelled', cancellationReason: '' }));
    expect(errors.some((e) => e.field === 'cancellationReason')).toBe(true);
  });

  it('does not require Project Status/Completion when Cancelled', () => {
    const errors = validateProjectForm(
      baseValues({ projectStage: 'Cancelled', cancellationReason: 'Budget withdrawn', projectStatus: '', projectCompletion: '' }),
    );
    expect(errors.some((e) => e.field === 'projectStatus')).toBe(false);
    expect(errors.some((e) => e.field === 'projectCompletion')).toBe(false);
  });

  it('requires Delay Reason only when Project Status is Delayed (case 13)', () => {
    const withoutReason = validateProjectForm(baseValues({ projectStatus: 'Delayed', delayReason: '' }));
    expect(withoutReason.some((e) => e.field === 'delayReason')).toBe(true);

    const onTrack = validateProjectForm(baseValues({ projectStatus: 'On track', delayReason: '' }));
    expect(onTrack.some((e) => e.field === 'delayReason')).toBe(false);
  });

  it('rejects a non-numeric or invalid contact number', () => {
    const errors = validateProjectForm(baseValues({ contactNumber: 'call-me-maybe!!' }));
    expect(errors.some((e) => e.field === 'contactNumber')).toBe(true);
  });

  it('accepts sanitized demo contact numbers with digits, spaces, brackets, + and -', () => {
    const errors = validateProjectForm(baseValues({ contactNumber: '+971 (50) 000-0000' }));
    expect(errors.some((e) => e.field === 'contactNumber')).toBe(false);
  });
});

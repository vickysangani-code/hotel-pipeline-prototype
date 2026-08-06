export interface FieldError {
  field: string;
  message: string;
}

export interface ProjectFormValues {
  hotelName: string;
  city: string;
  district: string;
  tourismZone: string;
  star: string;
  hotelType: string;
  rooms: string; // kept as string while editing, validated as a positive whole number
  openingMonth: string;
  openingYear: string;
  projectStage: string;
  projectStatus: string;
  projectCompletion: string;
  cancellationReason: string;
  delayReason: string;
  locationLink: string;
  latitude: string;
  longitude: string;
  plotNumber: string;
  sectorDetails: string;
  contactNumber: string;
}

const ROOMS_PATTERN = /^[1-9][0-9]*$/;
// Digits, spaces, brackets, plus sign and hyphen only.
const PHONE_PATTERN = /^[0-9()+\- ]+$/;

export function validateRooms(value: string): string | null {
  if (value.trim() === '') return 'Rooms is required.';
  if (!ROOMS_PATTERN.test(value.trim())) {
    return 'Rooms must be a positive whole number (no zero, negatives, decimals or letters).';
  }
  return null;
}

export function validateLatitude(value: string): string | null {
  if (value.trim() === '') return 'Latitude is required.';
  const n = Number(value);
  if (Number.isNaN(n)) return 'Latitude must be a number.';
  if (n < -90 || n > 90) return 'Latitude must be between -90 and 90.';
  return null;
}

export function validateLongitude(value: string): string | null {
  if (value.trim() === '') return 'Longitude is required.';
  const n = Number(value);
  if (Number.isNaN(n)) return 'Longitude must be a number.';
  if (n < -180 || n > 180) return 'Longitude must be between -180 and 180.';
  return null;
}

export function validateContactNumber(value: string): string | null {
  if (value.trim() === '') return 'Contact Number is required.';
  if (!PHONE_PATTERN.test(value.trim())) {
    return 'Contact Number may only contain digits, spaces, brackets, + and -.';
  }
  return null;
}

/** Full form validation. Returns an empty array when the form is valid. */
export function validateProjectForm(values: ProjectFormValues): FieldError[] {
  const errors: FieldError[] = [];
  const require = (field: keyof ProjectFormValues, label: string) => {
    if (!values[field] || values[field].toString().trim() === '') {
      errors.push({ field, message: `${label} is required.` });
    }
  };

  require('hotelName', 'Hotel Name');
  require('city', 'City');
  require('district', 'District');
  require('tourismZone', 'Tourism Zone');
  require('star', 'Star Rating');
  require('hotelType', 'Hotel Type');
  require('openingMonth', 'Opening Month');
  require('openingYear', 'Opening Year');
  require('projectStage', 'Project Stage');
  require('plotNumber', 'Plot Number');
  require('sectorDetails', 'Sector Details');

  const roomsError = validateRooms(values.rooms);
  if (roomsError) errors.push({ field: 'rooms', message: roomsError });

  const latError = validateLatitude(values.latitude);
  if (latError) errors.push({ field: 'latitude', message: latError });

  const lngError = validateLongitude(values.longitude);
  if (lngError) errors.push({ field: 'longitude', message: lngError });

  const contactError = validateContactNumber(values.contactNumber);
  if (contactError) errors.push({ field: 'contactNumber', message: contactError });

  const isCancelled = values.projectStage === 'Cancelled';
  const isDelayed = values.projectStatus === 'Delayed';

  if (isCancelled) {
    if (!values.cancellationReason || values.cancellationReason.trim() === '') {
      errors.push({ field: 'cancellationReason', message: 'Cancellation Reason is required when Project Stage is Cancelled.' });
    }
  } else {
    require('projectStatus', 'Project Status');
    require('projectCompletion', 'Project Completion');
  }

  if (isDelayed && !isCancelled) {
    if (!values.delayReason || values.delayReason.trim() === '') {
      errors.push({ field: 'delayReason', message: 'Delay Reason is required when Project Status is Delayed.' });
    }
  }

  return errors;
}

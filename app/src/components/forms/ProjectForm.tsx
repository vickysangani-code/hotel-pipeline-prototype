import { useMemo, useState } from 'react';
import type { QuarterlyUpdate, User } from '../../data/types';
import { listOptions } from '../../data/seed/listOptions';
import { defaultHotelTypeForStar, deriveLocationLink, deriveOpeningQuarter } from '../../lib/derive';
import { validateProjectForm, type FieldError, type ProjectFormValues } from '../../lib/validation';
import { fieldLabel } from '../../lib/fieldLabels';

export type { ProjectFormValues } from '../../lib/validation';

export function valuesFromUpdate(update: QuarterlyUpdate): ProjectFormValues {
  return {
    hotelName: update.hotelName,
    city: update.city,
    district: update.district,
    tourismZone: update.tourismZone,
    star: update.star,
    hotelType: update.hotelType,
    rooms: String(update.rooms),
    openingMonth: update.openingMonth,
    openingYear: String(update.openingYear),
    projectStage: update.projectStage,
    projectStatus: update.projectStatus,
    projectCompletion: update.projectCompletion,
    cancellationReason: update.cancellationReason === 'Not Applicable' ? '' : update.cancellationReason,
    delayReason: update.delayReason === 'Not Applicable' ? '' : update.delayReason,
    locationLink: update.locationLink,
    latitude: String(update.latitude),
    longitude: String(update.longitude),
    plotNumber: update.plotNumber,
    sectorDetails: update.sectorDetails,
    contactNumber: update.contactNumber,
  };
}

export function emptyValues(prefilledContactNumber: string): ProjectFormValues {
  return {
    hotelName: '', city: '', district: '', tourismZone: '',
    star: '', hotelType: '', rooms: '',
    openingMonth: '', openingYear: '',
    projectStage: '', projectStatus: '', projectCompletion: '',
    cancellationReason: '', delayReason: '',
    locationLink: '', latitude: '', longitude: '',
    plotNumber: '', sectorDetails: '',
    contactNumber: prefilledContactNumber,
  };
}

interface ProjectFormProps {
  values: ProjectFormValues;
  onChange: (values: ProjectFormValues) => void;
  developer: User;
  quarterLabel: string;
  errors: FieldError[];
  disabled?: boolean;
}

function errorFor(errors: FieldError[], field: string): string | undefined {
  return errors.find((e) => e.field === field)?.message;
}

export function ProjectForm({ values, onChange, developer, quarterLabel, errors, disabled }: ProjectFormProps) {
  const [pendingClearDelay, setPendingClearDelay] = useState(false);
  const isCancelled = values.projectStage === 'Cancelled';
  const isDelayed = values.projectStatus === 'Delayed' && !isCancelled;
  const openingQuarter = useMemo(() => deriveOpeningQuarter(values.openingMonth), [values.openingMonth]);
  const derivedLink = useMemo(
    () => deriveLocationLink(Number(values.latitude), Number(values.longitude)),
    [values.latitude, values.longitude],
  );

  function set<K extends keyof ProjectFormValues>(key: K, value: ProjectFormValues[K]) {
    onChange({ ...values, [key]: value });
  }

  function handleStarChange(star: string) {
    onChange({ ...values, star, hotelType: defaultHotelTypeForStar(star) });
  }

  function handleStageChange(stage: string) {
    if (stage === 'Cancelled') {
      onChange({
        ...values,
        projectStage: stage,
        projectStatus: 'Not Applicable',
        projectCompletion: 'Not Applicable',
        delayReason: '',
      });
    } else {
      onChange({
        ...values,
        projectStage: stage,
        projectStatus: values.projectStatus === 'Not Applicable' ? '' : values.projectStatus,
        projectCompletion: values.projectCompletion === 'Not Applicable' ? '' : values.projectCompletion,
      });
    }
  }

  function handleStatusChange(status: string) {
    if (status !== 'Delayed' && values.delayReason.trim() !== '') {
      const confirmed = window.confirm(
        'Project Status is no longer Delayed. Clear the existing Delay Reason?',
      );
      if (confirmed) {
        onChange({ ...values, projectStatus: status, delayReason: '' });
        return;
      }
      setPendingClearDelay(true);
    }
    onChange({ ...values, projectStatus: status });
  }

  const openingYearOptions = listOptions.year;

  return (
    <div>
      <fieldset className="form-section" disabled={disabled}>
        <h3>Property Information</h3>
        <div className="form-grid">
          <div className="form-field">
            <label htmlFor="hotelName">Hotel Name</label>
            <input
              id="hotelName"
              className={errorFor(errors, 'hotelName') ? 'has-error' : ''}
              value={values.hotelName}
              onChange={(e) => set('hotelName', e.target.value)}
            />
            {errorFor(errors, 'hotelName') && <span className="field-error">{errorFor(errors, 'hotelName')}</span>}
          </div>
          <div className="form-field">
            <label htmlFor="ownerName">Owner Name</label>
            <input id="ownerName" value={developer.organisationName ?? developer.displayName} disabled readOnly />
            <span className="hint">Read-only — populated from your login profile.</span>
          </div>
          <div className="form-field">
            <label htmlFor="updateQuarter">Update Quarter</label>
            <input id="updateQuarter" value={quarterLabel} disabled readOnly />
            <span className="hint">Read-only — set by the active update cycle.</span>
          </div>
          <div className="form-field">
            <label htmlFor="city">City</label>
            <select id="city" className={errorFor(errors, 'city') ? 'has-error' : ''} value={values.city} onChange={(e) => set('city', e.target.value)}>
              <option value="">Select City</option>
              {listOptions.city.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
            {errorFor(errors, 'city') && <span className="field-error">{errorFor(errors, 'city')}</span>}
          </div>
          <div className="form-field">
            <label htmlFor="district">District</label>
            <select id="district" className={errorFor(errors, 'district') ? 'has-error' : ''} value={values.district} onChange={(e) => set('district', e.target.value)}>
              <option value="">Select District</option>
              {listOptions.district.map((d) => <option key={d} value={d}>{d}</option>)}
            </select>
            {errorFor(errors, 'district') && <span className="field-error">{errorFor(errors, 'district')}</span>}
          </div>
          <div className="form-field">
            <label htmlFor="tourismZone">Tourism Zone</label>
            <select id="tourismZone" className={errorFor(errors, 'tourismZone') ? 'has-error' : ''} value={values.tourismZone} onChange={(e) => set('tourismZone', e.target.value)}>
              <option value="">Select Tourism Zone</option>
              {listOptions.tourismZone.map((z) => <option key={z} value={z}>{z}</option>)}
            </select>
            {errorFor(errors, 'tourismZone') && <span className="field-error">{errorFor(errors, 'tourismZone')}</span>}
          </div>
        </div>
      </fieldset>

      <fieldset className="form-section" disabled={disabled}>
        <h3>Classification and Inventory</h3>
        <div className="form-grid">
          <div className="form-field">
            <label htmlFor="star">Star Rating</label>
            <select id="star" className={errorFor(errors, 'star') ? 'has-error' : ''} value={values.star} onChange={(e) => handleStarChange(e.target.value)}>
              <option value="">Select Star Rating</option>
              {listOptions.star.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
            {errorFor(errors, 'star') && <span className="field-error">{errorFor(errors, 'star')}</span>}
          </div>
          <div className="form-field">
            <label htmlFor="hotelType">Hotel Type</label>
            <select id="hotelType" className={errorFor(errors, 'hotelType') ? 'has-error' : ''} value={values.hotelType} onChange={(e) => set('hotelType', e.target.value)}>
              <option value="">Select Hotel Type</option>
              {listOptions.hotelType.map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
            <span className="hint">Defaults from Star Rating; you may change it to another approved type.</span>
            {errorFor(errors, 'hotelType') && <span className="field-error">{errorFor(errors, 'hotelType')}</span>}
          </div>
          <div className="form-field">
            <label htmlFor="rooms">Number of Rooms</label>
            <input
              id="rooms"
              inputMode="numeric"
              className={errorFor(errors, 'rooms') ? 'has-error' : ''}
              value={values.rooms}
              onChange={(e) => set('rooms', e.target.value)}
            />
            {errorFor(errors, 'rooms') && <span className="field-error">{errorFor(errors, 'rooms')}</span>}
          </div>
        </div>
      </fieldset>

      <fieldset className="form-section" disabled={disabled}>
        <h3>Opening Timeline</h3>
        <div className="form-grid">
          <div className="form-field">
            <label htmlFor="openingMonth">Opening Month</label>
            <select id="openingMonth" className={errorFor(errors, 'openingMonth') ? 'has-error' : ''} value={values.openingMonth} onChange={(e) => set('openingMonth', e.target.value)}>
              <option value="">Select Month</option>
              {listOptions.month.map((m) => <option key={m} value={m}>{m}</option>)}
            </select>
            {errorFor(errors, 'openingMonth') && <span className="field-error">{errorFor(errors, 'openingMonth')}</span>}
          </div>
          <div className="form-field">
            <label htmlFor="openingQuarter">Opening Quarter</label>
            <input id="openingQuarter" value={openingQuarter} disabled readOnly />
            <span className="hint">Derived automatically from Opening Month.</span>
          </div>
          <div className="form-field">
            <label htmlFor="openingYear">Opening Year</label>
            <select id="openingYear" className={errorFor(errors, 'openingYear') ? 'has-error' : ''} value={values.openingYear} onChange={(e) => set('openingYear', e.target.value)}>
              <option value="">Select Year</option>
              {openingYearOptions.map((y) => <option key={y} value={y}>{y}</option>)}
            </select>
            {errorFor(errors, 'openingYear') && <span className="field-error">{errorFor(errors, 'openingYear')}</span>}
          </div>
        </div>
      </fieldset>

      <fieldset className="form-section" disabled={disabled}>
        <h3>Project Progress</h3>
        <div className="form-grid">
          <div className="form-field">
            <label htmlFor="projectStage">Project Stage</label>
            <select id="projectStage" className={errorFor(errors, 'projectStage') ? 'has-error' : ''} value={values.projectStage} onChange={(e) => handleStageChange(e.target.value)}>
              <option value="">Select Project Stage</option>
              {listOptions.projectStage.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
            {errorFor(errors, 'projectStage') && <span className="field-error">{errorFor(errors, 'projectStage')}</span>}
          </div>
          <div className="form-field">
            <label htmlFor="projectStatus">Project Status</label>
            <select
              id="projectStatus"
              className={errorFor(errors, 'projectStatus') ? 'has-error' : ''}
              value={values.projectStatus}
              disabled={disabled || isCancelled}
              onChange={(e) => handleStatusChange(e.target.value)}
            >
              <option value="">Select Project Status</option>
              {listOptions.projectStatus.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
            {isCancelled && <span className="hint">Set to Not Applicable automatically because Project Stage is Cancelled.</span>}
            {errorFor(errors, 'projectStatus') && <span className="field-error">{errorFor(errors, 'projectStatus')}</span>}
          </div>
          <div className="form-field">
            <label htmlFor="projectCompletion">Project Completion</label>
            <select
              id="projectCompletion"
              className={errorFor(errors, 'projectCompletion') ? 'has-error' : ''}
              value={values.projectCompletion}
              disabled={disabled || isCancelled}
              onChange={(e) => set('projectCompletion', e.target.value)}
            >
              <option value="">Select Project Completion</option>
              {listOptions.projectCompletion.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
            {isCancelled && <span className="hint">Set to Not Applicable automatically because Project Stage is Cancelled.</span>}
            {errorFor(errors, 'projectCompletion') && <span className="field-error">{errorFor(errors, 'projectCompletion')}</span>}
          </div>
          {isCancelled && (
            <div className="form-field full-width">
              <label htmlFor="cancellationReason">Cancellation Reason (mandatory)</label>
              <textarea
                id="cancellationReason"
                className={errorFor(errors, 'cancellationReason') ? 'has-error' : ''}
                value={values.cancellationReason}
                onChange={(e) => set('cancellationReason', e.target.value)}
              />
              {errorFor(errors, 'cancellationReason') && <span className="field-error">{errorFor(errors, 'cancellationReason')}</span>}
            </div>
          )}
          {isDelayed && (
            <div className="form-field full-width">
              <label htmlFor="delayReason">Delay Reason (mandatory)</label>
              <textarea
                id="delayReason"
                className={errorFor(errors, 'delayReason') ? 'has-error' : ''}
                value={values.delayReason}
                onChange={(e) => set('delayReason', e.target.value)}
              />
              {errorFor(errors, 'delayReason') && <span className="field-error">{errorFor(errors, 'delayReason')}</span>}
            </div>
          )}
          {pendingClearDelay && !isDelayed && values.delayReason.trim() !== '' && (
            <div className="form-field full-width hint">
              Delay Reason kept — Project Status was changed away from Delayed but the existing reason was not cleared.
            </div>
          )}
        </div>
      </fieldset>

      <fieldset className="form-section" disabled={disabled}>
        <h3>Location</h3>
        <div className="form-grid">
          <div className="form-field">
            <label htmlFor="latitude">Latitude</label>
            <input
              id="latitude"
              inputMode="decimal"
              className={errorFor(errors, 'latitude') ? 'has-error' : ''}
              value={values.latitude}
              onChange={(e) => set('latitude', e.target.value)}
            />
            {errorFor(errors, 'latitude') && <span className="field-error">{errorFor(errors, 'latitude')}</span>}
          </div>
          <div className="form-field">
            <label htmlFor="longitude">Longitude</label>
            <input
              id="longitude"
              inputMode="decimal"
              className={errorFor(errors, 'longitude') ? 'has-error' : ''}
              value={values.longitude}
              onChange={(e) => set('longitude', e.target.value)}
            />
            {errorFor(errors, 'longitude') && <span className="field-error">{errorFor(errors, 'longitude')}</span>}
          </div>
          <div className="form-field">
            <label htmlFor="locationLink">Location Link (derived)</label>
            <input id="locationLink" value={derivedLink} disabled readOnly />
            <div>
              <a href={derivedLink || undefined} target="_blank" rel="noreferrer" className="btn btn-sm" aria-disabled={!derivedLink}>
                Open in Google Maps
              </a>
            </div>
            <span className="hint">
              No Google Maps API key is used. To find coordinates: open Google Maps, right-click the location, and
              copy the latitude/longitude shown at the top of the context menu.
            </span>
          </div>
          <div className="form-field">
            <label htmlFor="plotNumber">Plot Number</label>
            <input
              id="plotNumber"
              className={errorFor(errors, 'plotNumber') ? 'has-error' : ''}
              value={values.plotNumber}
              onChange={(e) => set('plotNumber', e.target.value)}
            />
            {errorFor(errors, 'plotNumber') && <span className="field-error">{errorFor(errors, 'plotNumber')}</span>}
          </div>
          <div className="form-field">
            <label htmlFor="sectorDetails">Sector Details</label>
            <input
              id="sectorDetails"
              className={errorFor(errors, 'sectorDetails') ? 'has-error' : ''}
              value={values.sectorDetails}
              onChange={(e) => set('sectorDetails', e.target.value)}
            />
            {errorFor(errors, 'sectorDetails') && <span className="field-error">{errorFor(errors, 'sectorDetails')}</span>}
          </div>
        </div>
      </fieldset>

      <fieldset className="form-section" disabled={disabled}>
        <h3>Developer Contact</h3>
        <div className="form-grid">
          <div className="form-field">
            <label htmlFor="contactNumber">Developer Contact Number</label>
            <input
              id="contactNumber"
              className={errorFor(errors, 'contactNumber') ? 'has-error' : ''}
              value={values.contactNumber}
              onChange={(e) => set('contactNumber', e.target.value)}
            />
            <span className="hint">Prefilled from your developer profile; sanitized demonstration values only.</span>
            {errorFor(errors, 'contactNumber') && <span className="field-error">{errorFor(errors, 'contactNumber')}</span>}
          </div>
        </div>
      </fieldset>
    </div>
  );
}

export function runValidation(values: ProjectFormValues): FieldError[] {
  return validateProjectForm(values);
}

export function summarizeErrors(errors: FieldError[]) {
  return errors.map((e) => `${fieldLabel(e.field)}: ${e.message}`);
}

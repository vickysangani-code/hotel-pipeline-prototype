import type { AppState } from '../data/types';
import { buildInitialState, SCHEMA_VERSION } from './seedState';

export const STORAGE_KEY = 'hotel-pipeline-portal-prototype-state-v1';

export function loadState(): AppState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return buildInitialState();
    const parsed = JSON.parse(raw) as AppState;
    if (!parsed || parsed.schemaVersion !== SCHEMA_VERSION) return buildInitialState();
    return parsed;
  } catch {
    return buildInitialState();
  }
}

export function saveState(state: AppState): void {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

/** PMO-only "Reset Prototype Data" action: wipes and rebuilds from the workbook seed. */
export function resetState(): AppState {
  const fresh = buildInitialState();
  saveState(fresh);
  return fresh;
}

import type { AppState, AuditLogEntry } from '../data/types';

export function getAuditForProject(state: AppState, hotelProjectId: string): AuditLogEntry[] {
  return state.auditLog
    .filter((entry) => entry.hotelProjectId === hotelProjectId)
    .slice()
    .sort((a, b) => a.timestamp.localeCompare(b.timestamp));
}

export function getAuditForDeveloper(state: AppState, developerId: string): AuditLogEntry[] {
  return state.auditLog
    .filter((entry) => entry.developerId === developerId)
    .slice()
    .sort((a, b) => b.timestamp.localeCompare(a.timestamp));
}

export function getGlobalAudit(state: AppState): AuditLogEntry[] {
  return state.auditLog.slice().sort((a, b) => b.timestamp.localeCompare(a.timestamp));
}

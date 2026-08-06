import type { SubmissionStatus } from '../../data/types';

const LABELS: Record<SubmissionStatus, string> = {
  Draft: 'Draft',
  Submitted: 'Submitted',
  ReturnedForCorrection: 'Returned for Correction',
  Approved: 'Approved',
};

export function StatusBadge({ status }: { status: SubmissionStatus }) {
  return <span className={`status-badge status-${status}`}>{LABELS[status]}</span>;
}

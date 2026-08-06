// Demo-only credential seed. Plaintext passwords are acceptable ONLY in this
// front-end prototype. See PROTOTYPE_LIMITATIONS.md and PRODUCTION_HANDOVER.md.
import type { User } from '../types';

export const seedUsers: User[] = [
  {
    id: 'USER-EAGLEHILLS',
    username: 'eaglehills.demo',
    password: 'Demo@123',
    role: 'developer',
    developerId: 'DEV-EAGLE-HILLS-001',
    organisationName: 'Eagle Hills',
    displayName: 'Eagle Hills Developer',
  },
  {
    id: 'USER-TOURISMPMO',
    username: 'tourismpmo.demo',
    password: 'Admin@123',
    role: 'tourism_pmo',
    displayName: 'Tourism PMO Reviewer',
  },
];

// Test-only record belonging to a different developer, used exclusively by
// automated access-control tests to prove URL manipulation cannot expose
// another developer's project. Never seeded into the live application state.
export const OTHER_DEVELOPER_ID = 'DEV-OTHER-DEVELOPER-999';

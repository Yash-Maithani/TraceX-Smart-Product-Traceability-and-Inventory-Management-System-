/**
 * The public read-only demo account (seeded by the backend when DEMO_PASSWORD is set).
 * Its sign-in is published in the README on purpose. The backend refuses every change it asks
 * for (DEMO_READ_ONLY); the checks here only spare visitors buttons that would fail.
 */
export const DEMO_USERNAME = 'demo';
export const DEMO_PASSWORD = 'TraceX-Demo-2026';

export function isDemoUser(user: { username?: string | null } | null | undefined): boolean {
  return user?.username === DEMO_USERNAME;
}

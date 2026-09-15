// Single source of truth for "is this you, Absaad." Both the admin
// page AND every admin server action check this independently — a
// server action is a real network endpoint regardless of which page
// rendered the button that calls it, so gating only the page isn't
// enough on its own.
//
// TODO(Absaad): if you ever add a second admin (staff helping you
// manage upgrades), swap this for a real `role = 'admin'` column on
// profiles instead of a hardcoded ID list.
export const ADMIN_USER_IDS = ["58528b84-a89c-4e12-8a2b-548bbadffafa"];

export function isAdminUser(userId: string | undefined | null): boolean {
  return Boolean(userId && ADMIN_USER_IDS.includes(userId));
}

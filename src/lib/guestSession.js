const STORAGE_KEY = 'biaparty_guest_session';

export function saveGuestSession(invitation) {
  sessionStorage.setItem(STORAGE_KEY, JSON.stringify(invitation));
}

export function loadGuestSession() {
  const raw = sessionStorage.getItem(STORAGE_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function clearGuestSession() {
  sessionStorage.removeItem(STORAGE_KEY);
}

/**
 * Typed localStorage helpers. Keys are namespaced under `muay.`.
 * Browsers deny storage in private windows and sandboxed previews; the app then runs for the session without saving.
 */
const storage: Storage | null = (() => {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
})();

export function readJSON<T>(key: string, initial: T): T {
  const raw = storage?.getItem(`muay.${key}`) ?? null;
  return raw === null ? initial : (JSON.parse(raw) as T);
}

export function writeJSON<T>(key: string, value: T): void {
  storage?.setItem(`muay.${key}`, JSON.stringify(value));
}

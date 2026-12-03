/** Typed localStorage helpers. Keys are namespaced under `muay.`. */
export function readJSON<T>(key: string, initial: T): T {
  const raw = localStorage.getItem(`muay.${key}`);
  return raw === null ? initial : (JSON.parse(raw) as T);
}

export function writeJSON<T>(key: string, value: T): void {
  localStorage.setItem(`muay.${key}`, JSON.stringify(value));
}

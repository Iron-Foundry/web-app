// A browser can throw on any localStorage access: Firefox raises NS_ERROR_FAILURE
// on a broken profile, and blocked site data raises SecurityError.

function reportStorageFailure(key: string, cause: unknown): void {
  console.warn(`Browser storage failed for "${key}"`, cause);
}

/** The stored value, or null when there is none or the browser storage fails. */
export function readStored(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch (cause) {
    reportStorageFailure(key, cause);
    return null;
  }
}

/** Stores the value, and returns false when the browser storage fails. */
export function writeStored(key: string, value: string): boolean {
  try {
    localStorage.setItem(key, value);
    return true;
  } catch (cause) {
    reportStorageFailure(key, cause);
    return false;
  }
}

/** Removes the value, and returns false when the browser storage fails. */
export function removeStored(key: string): boolean {
  try {
    localStorage.removeItem(key);
    return true;
  } catch (cause) {
    reportStorageFailure(key, cause);
    return false;
  }
}

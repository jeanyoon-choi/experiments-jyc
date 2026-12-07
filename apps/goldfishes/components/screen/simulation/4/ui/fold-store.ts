// Whether a fold is open, remembered per viewer in localStorage.

const FOLD_STORE = "goldfishes.simulation-4.fold.";

export function storedOpen(id: string, fallback: boolean) {
  try {
    const value = window.localStorage.getItem(FOLD_STORE + id);
    return value === null ? fallback : value === "1";
  } catch {
    return fallback;
  }
}

export function storeOpen(id: string, open: boolean) {
  try {
    window.localStorage.setItem(FOLD_STORE + id, open ? "1" : "0");
  } catch {
    // Storage unavailable: the fold still works, it is only not remembered.
  }
}

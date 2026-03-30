export function isTauriShell(): boolean {
  if (typeof window === "undefined") return false;
  return (
    Object.prototype.hasOwnProperty.call(window, "__TAURI_INTERNALS__") ||
    Object.prototype.hasOwnProperty.call(window, "__TAURI__")
  );
}

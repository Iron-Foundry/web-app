const pad = (n: number): string => String(n).padStart(2, "0");

/** An ISO instant as the `YYYY-MM-DDTHH:mm` value of a datetime-local box, in the browser's zone. */
export function toLocalInput(iso: string | null): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

/** A datetime-local box value, read in the browser's zone, as an ISO instant. An empty box is null. */
export function localInputToIso(local: string): string | null {
  return local ? new Date(local).toISOString() : null;
}

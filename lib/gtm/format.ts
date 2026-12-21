// Board times are stored in UTC and shown in IST, the owner's timezone. Fixed locale
// and zone so the server and the browser produce the same string.
const stamp = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Asia/Kolkata",
  day: "2-digit",
  month: "short",
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
});

export function fmtIst(iso: string | null | undefined): string {
  if (!iso) return "";
  return stamp.format(new Date(iso)).replace(",", "");
}

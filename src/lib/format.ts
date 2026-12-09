import { format } from "date-fns";
export const dateLabel = (s: string) =>
  format(new Date(s.slice(0, 10) + "T12:00:00"), "d MMM yyyy");
export const timestamp = (s: string | null) =>
  s
    ? `${dateLabel(s)}, ${new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Kolkata", hour: "2-digit", minute: "2-digit", hour12: false }).format(new Date(s))} IST`
    : "Not yet recorded";
export function download(name: string, text: string, type = "text/plain") {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

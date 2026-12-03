import type { Gender } from "@/types/db";

const ghs = new Intl.NumberFormat("en-GH", { maximumFractionDigits: 0 });

export const formatGhs = (n: number | null | undefined) =>
  n == null ? "Price on request" : `GH₵ ${ghs.format(n)}`;

export const genderLabel: Record<Gender, string> = {
  male: "Male",
  female: "Female",
  mixed: "Mixed",
};

export const occupancyLabel = (n: number) => (n === 1 ? "Single room" : `${n} in a room`);

export const walkLabel = (m: number | null) => (m == null ? "Distance not set" : `${m} min walk`);

export function updatedLabel(iso: string, now = new Date()) {
  const days = Math.floor((now.getTime() - new Date(iso).getTime()) / 86_400_000);
  if (days <= 0) return "Updated today";
  if (days === 1) return "Updated yesterday";
  if (days < 30) return `Updated ${days} days ago`;
  const months = Math.floor(days / 30);
  return `Updated ${months} month${months > 1 ? "s" : ""} ago`;
}

// Ghana numbers: "024 123 4567" or "+233 24..." -> "233241234567"
export function toIntlPhone(raw: string) {
  const digits = raw.replace(/\D/g, "");
  if (digits.startsWith("233")) return digits;
  if (digits.startsWith("0")) return `233${digits.slice(1)}`;
  return digits;
}

export function photoUrl(path: string | null) {
  if (!path) return null;
  if (path.startsWith("http") || path.startsWith("/")) return path;
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL;
  return base ? `${base}/storage/v1/object/public/hostel-photos/${path}` : null;
}

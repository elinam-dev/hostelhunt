import { z } from "zod";

// Accepts "024 123 4567" or "+233 24 123 4567".
const ghPhone = z
  .string()
  .trim()
  .refine((v) => /^(0\d{9}|233\d{9})$/.test(v.replace(/[\s()+-]/g, "")), "Enter a Ghana number, like 024 123 4567");

const optionalPhone = z.union([z.literal("").transform(() => null), ghPhone]);
const name = z.string().trim().min(2, "Enter your name").max(80, "That name is too long");

export const accountSchema = z.object({ full_name: name, phone: optionalPhone });

export const joinSchema = z.object({
  full_name: name,
  phone: ghPhone,
  whatsapp: optionalPhone,
  applied_hostel_name: z.string().trim().min(2, "Enter the hostel's name").max(120, "That name is too long"),
  applied_hostel_role: z.enum(["owner", "caretaker"], "Choose owner or caretaker"),
});

// Only allow paths on this site, so a login link can't send people elsewhere.
export function safeNext(next: string | null | undefined): string {
  if (!next || !/^\/(?![/\\])/.test(next) || /[\\\u0000-\u001f]/.test(next)) return "/account";
  return next;
}

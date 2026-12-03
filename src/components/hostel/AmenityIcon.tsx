import {
  BookOpen,
  Bus,
  Car,
  Cctv,
  Check,
  CookingPot,
  Droplets,
  ShieldCheck,
  Shirt,
  Wifi,
  Zap,
  type LucideIcon,
} from "lucide-react";

const ICONS: Record<string, LucideIcon> = {
  droplets: Droplets,
  zap: Zap,
  wifi: Wifi,
  "shield-check": ShieldCheck,
  cctv: Cctv,
  "book-open": BookOpen,
  shirt: Shirt,
  car: Car,
  bus: Bus,
  "cooking-pot": CookingPot,
};

export function AmenityIcon({ name, className }: { name: string; className?: string }) {
  const Icon = ICONS[name] ?? Check;
  return <Icon className={className} aria-hidden="true" />;
}

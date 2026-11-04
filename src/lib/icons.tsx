import {
  Award,
  BadgeCheck,
  Box,
  CheckCircle2,
  ClipboardList,
  Coffee,
  FileText,
  Globe2,
  Handshake,
  Leaf,
  MessageCircle,
  Package,
  Search,
  ShieldCheck,
  Ship,
  Sparkles,
  Sprout,
  Truck,
  Users,
  Wheat,
  type LucideIcon,
} from "lucide-react";

export const ICONS: Record<string, LucideIcon> = {
  clipboard: ClipboardList,
  "file-text": FileText,
  "check-circle": CheckCircle2,
  search: Search,
  package: Package,
  ship: Ship,
  "message-circle": MessageCircle,
  users: Users,
  sprout: Sprout,
  "shield-check": ShieldCheck,
  handshake: Handshake,
  sparkles: Sparkles,
  globe: Globe2,
  leaf: Leaf,
  award: Award,
  badge: BadgeCheck,
  box: Box,
  truck: Truck,
  coffee: Coffee,
  wheat: Wheat,
};

export const ICON_NAMES = Object.keys(ICONS);

export function Icon({ name, className }: { name: string | null | undefined; className?: string }) {
  const Cmp = ICONS[name ?? ""] ?? Sparkles;
  return <Cmp className={className} strokeWidth={1.5} aria-hidden />;
}

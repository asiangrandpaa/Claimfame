import { LuGlobe } from "react-icons/lu";
import { SiInstagram, SiTiktok, SiX, SiYoutube } from "react-icons/si";
import { PLATFORM_LABEL } from "@/lib/platforms";
import type { Platform } from "@/lib/types";

const ICONS = { instagram: SiInstagram, youtube: SiYoutube, tiktok: SiTiktok, x: SiX, website: LuGlobe };

export function PlatformIcon({ platform, className }: { platform: Platform; className?: string }) {
  const Icon = ICONS[platform];
  return <Icon className={className} aria-label={PLATFORM_LABEL[platform]} role="img" />;
}

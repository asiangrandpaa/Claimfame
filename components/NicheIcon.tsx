import type { IconType } from "react-icons";
import {
  LuBriefcase,
  LuCpu,
  LuDumbbell,
  LuEyeOff,
  LuGamepad2,
  LuGraduationCap,
  LuLaugh,
  LuLayoutGrid,
  LuPalette,
  LuPlane,
  LuSparkles,
  LuUtensils,
  LuWallet,
} from "react-icons/lu";

const ICONS: Record<string, IconType> = {
  "AI & Tech": LuCpu,
  "Finance & Money": LuWallet,
  "Business & Make Money Online": LuBriefcase,
  "Vlogging & Travel": LuPlane,
  "Beauty & Fashion": LuSparkles,
  Food: LuUtensils,
  "Fitness & Wellness": LuDumbbell,
  "Gaming & Streaming": LuGamepad2,
  "Comedy & Entertainment": LuLaugh,
  "Education & Skills": LuGraduationCap,
  "Faceless & Theme Pages": LuEyeOff,
  "Art & Design": LuPalette,
};

export function NicheIcon({ niche, className }: { niche: string | "all"; className?: string }) {
  const Icon = niche === "all" ? LuLayoutGrid : (ICONS[niche] ?? LuLayoutGrid);
  return <Icon className={className} aria-hidden />;
}

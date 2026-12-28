import {
  IconBatik,
  IconBook,
  IconFlask,
  IconGlobe,
  IconLeaf,
  IconMap,
  IconNumbers,
  IconTemple,
  type IconProps,
} from "@/components/brand/Icons";
import type { SubjectId } from "@/lib/curriculum/framework";

const SUBJECT_ICONS: Record<SubjectId, (props: IconProps) => React.JSX.Element> = {
  matematika: IconNumbers,
  "bahasa-indonesia": IconBook,
  "bahasa-inggris": IconGlobe,
  ipas: IconLeaf,
  ipa: IconFlask,
  ips: IconMap,
  "pendidikan-pancasila": PancasilaIcon,
  "bahasa-daerah": IconTemple,
  "seni-budaya": IconBatik,
  pjok: RunnerIcon,
};

const SUBJECT_TONES: Record<SubjectId, string> = {
  matematika:
    "border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-300/20 dark:bg-amber-300/10 dark:text-amber-200",
  "bahasa-indonesia":
    "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-300/20 dark:bg-emerald-300/10 dark:text-emerald-200",
  "bahasa-inggris":
    "border-sky-200 bg-sky-50 text-sky-700 dark:border-sky-300/20 dark:bg-sky-300/10 dark:text-sky-200",
  ipas: "border-lime-200 bg-lime-50 text-lime-700 dark:border-lime-300/20 dark:bg-lime-300/10 dark:text-lime-200",
  ipa: "border-teal-200 bg-teal-50 text-teal-700 dark:border-teal-300/20 dark:bg-teal-300/10 dark:text-teal-200",
  ips: "border-orange-200 bg-orange-50 text-orange-700 dark:border-orange-300/20 dark:bg-orange-300/10 dark:text-orange-200",
  "pendidikan-pancasila":
    "border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-300/20 dark:bg-rose-300/10 dark:text-rose-200",
  "bahasa-daerah":
    "border-violet-200 bg-violet-50 text-violet-700 dark:border-violet-300/20 dark:bg-violet-300/10 dark:text-violet-200",
  "seni-budaya":
    "border-fuchsia-200 bg-fuchsia-50 text-fuchsia-700 dark:border-fuchsia-300/20 dark:bg-fuchsia-300/10 dark:text-fuchsia-200",
  pjok: "border-red-200 bg-red-50 text-red-700 dark:border-red-300/20 dark:bg-red-300/10 dark:text-red-200",
};

export function SubjectMark({
  subjectId,
  compact = false,
}: {
  subjectId: string;
  compact?: boolean;
}) {
  const knownSubjectId = subjectId as SubjectId;
  const Icon = SUBJECT_ICONS[knownSubjectId] ?? IconBook;
  const tone =
    SUBJECT_TONES[knownSubjectId] ??
    "border-brand-200 bg-brand-50 text-brand-700 dark:border-emerald-300/20 dark:bg-emerald-300/10 dark:text-emerald-200";

  return (
    <span
      aria-hidden="true"
      className={`inline-flex shrink-0 items-center justify-center rounded-xl border ${tone} ${
        compact ? "h-7 w-7 rounded-lg" : "h-11 w-11"
      }`}
    >
      <Icon size={compact ? 16 : 22} />
    </span>
  );
}

function PancasilaIcon({ size = 24, ...props }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      <path
        d="M12 2.5 19.5 5v6.1c0 5-3.2 8.2-7.5 10.4-4.3-2.2-7.5-5.4-7.5-10.4V5L12 2.5Z"
        fill="currentColor"
        fillOpacity="0.18"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path d="m12 6.2 1.1 2.3 2.5.4-1.8 1.8.4 2.5-2.2-1.2-2.2 1.2.4-2.5-1.8-1.8 2.5-.4L12 6.2Z" fill="currentColor" />
      <circle cx="8.2" cy="16.2" r="0.9" fill="currentColor" />
      <circle cx="12" cy="17.2" r="0.9" fill="currentColor" />
      <circle cx="15.8" cy="16.2" r="0.9" fill="currentColor" />
    </svg>
  );
}

function RunnerIcon({ size = 24, ...props }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      <circle cx="16.8" cy="4.8" r="2.1" fill="currentColor" />
      <path
        d="m12.8 8.1 3.3 1.1 2.2 3.1M12.8 8.1l-2.1 4.2-3.5 1.5M10.7 12.3l3.4 1.8 1.2 4.7M7.2 13.8l-2.4 4.4M12.8 8.1l-2.6-1.4-2.3 1.1"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M3.2 20.5h5.3M14.8 20.5h5.1" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" opacity="0.55" />
    </svg>
  );
}

import type { CSSProperties } from "react";
import type { SubjectId } from "@/lib/curriculum/framework";

type SubjectArtwork = {
  src: string;
  position: string;
};

const SUBJECT_ARTWORK: Partial<Record<SubjectId, SubjectArtwork>> = {
  matematika: { src: "/subject-icons/subjects-core-sprite.webp", position: "0% 0%" },
  "bahasa-indonesia": { src: "/subject-icons/subjects-core-sprite.webp", position: "100% 0%" },
  "bahasa-inggris": { src: "/subject-icons/subjects-core-sprite.webp", position: "0% 100%" },
  "pendidikan-pancasila": { src: "/subject-icons/subjects-core-sprite.webp", position: "100% 100%" },
  ipas: { src: "/subject-icons/subjects-nusantara-sprite.webp", position: "0% 0%" },
  "bahasa-daerah": { src: "/subject-icons/subjects-nusantara-sprite.webp", position: "100% 0%" },
  "seni-budaya": { src: "/subject-icons/subjects-nusantara-sprite.webp", position: "0% 100%" },
  pjok: { src: "/subject-icons/subjects-nusantara-sprite.webp", position: "100% 100%" },
  ipa: { src: "/subject-icons/subjects-science-social-sprite.webp", position: "0% 0%" },
  ips: { src: "/subject-icons/subjects-science-social-sprite.webp", position: "100% 0%" },
};

const SUBJECT_TONES: Record<SubjectId, string> = {
  matematika:
    "border-amber-200 bg-amber-50 dark:border-amber-300/20 dark:bg-amber-300/10",
  "bahasa-indonesia":
    "border-emerald-200 bg-emerald-50 dark:border-emerald-300/20 dark:bg-emerald-300/10",
  "bahasa-inggris":
    "border-sky-200 bg-sky-50 dark:border-sky-300/20 dark:bg-sky-300/10",
  ipas: "border-lime-200 bg-lime-50 dark:border-lime-300/20 dark:bg-lime-300/10",
  ipa: "border-teal-200 bg-teal-50 dark:border-teal-300/20 dark:bg-teal-300/10",
  ips: "border-orange-200 bg-orange-50 dark:border-orange-300/20 dark:bg-orange-300/10",
  "pendidikan-pancasila":
    "border-rose-200 bg-rose-50 dark:border-rose-300/20 dark:bg-rose-300/10",
  "bahasa-daerah":
    "border-violet-200 bg-violet-50 dark:border-violet-300/20 dark:bg-violet-300/10",
  "seni-budaya":
    "border-fuchsia-200 bg-fuchsia-50 dark:border-fuchsia-300/20 dark:bg-fuchsia-300/10",
  pjok: "border-red-200 bg-red-50 dark:border-red-300/20 dark:bg-red-300/10",
  informatika: "border-cyan-200 bg-cyan-50 dark:border-cyan-300/20 dark:bg-cyan-300/10",
};

export function SubjectMark({
  subjectId,
  compact = false,
}: {
  subjectId: string;
  compact?: boolean;
}) {
  const knownSubjectId = subjectId as SubjectId;
  const artwork = SUBJECT_ARTWORK[knownSubjectId];
  const tone = SUBJECT_TONES[knownSubjectId] ?? SUBJECT_TONES["bahasa-indonesia"];
  const artworkStyle: CSSProperties | undefined = artwork ? {
    backgroundImage: `url('${artwork.src}')`,
    backgroundPosition: artwork.position,
    backgroundRepeat: "no-repeat",
    backgroundSize: "200% 200%",
  } : undefined;

  return (
    <span
      aria-hidden="true"
      className={`inline-flex shrink-0 items-center justify-center overflow-hidden rounded-xl border shadow-sm ${tone} ${
        compact ? "h-7 w-7 rounded-lg" : "h-11 w-11"
      }`}
    >
      {artwork ? (
        <span
          className={compact ? "h-[26px] w-[26px]" : "h-10 w-10"}
          style={artworkStyle}
        />
      ) : (
        <span className={`font-mono font-black text-cyan-800 dark:text-cyan-200 ${compact ? "text-lg" : "text-2xl"}`}>
          ⌘
        </span>
      )}
    </span>
  );
}

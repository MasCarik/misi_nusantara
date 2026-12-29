"use client";

import { useEffect, useState } from "react";

export function ActiveGradeBadge({
  initialGrade,
  contextLabel = "PETA AKTIF",
}: {
  initialGrade: number;
  contextLabel?: string;
}) {
  const [grade, setGrade] = useState(initialGrade);

  useEffect(() => {
    function handleGradeChange(event: Event) {
      const nextGrade = (event as CustomEvent<number>).detail;
      if (Number.isInteger(nextGrade) && nextGrade >= 4 && nextGrade <= 9) {
        setGrade(nextGrade);
      }
    }

    window.addEventListener("mission-grade-change", handleGradeChange);
    return () =>
      window.removeEventListener("mission-grade-change", handleGradeChange);
  }, []);

  return <>{contextLabel} &bull; KELAS {grade}</>;
}

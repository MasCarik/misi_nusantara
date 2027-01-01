"use client";

import { useEffect, useState } from "react";

export function ActiveGradeBadge({
  initialGrade,
  initialGradeSelected = true,
  contextLabel = "PETA AKTIF",
}: {
  initialGrade: number;
  initialGradeSelected?: boolean;
  contextLabel?: string;
}) {
  const [grade, setGrade] = useState(initialGrade);
  const [gradeSelected, setGradeSelected] = useState(initialGradeSelected);

  useEffect(() => {
    function handleGradeChange(event: Event) {
      const nextGrade = (event as CustomEvent<number>).detail;
      if (Number.isInteger(nextGrade) && nextGrade >= 4 && nextGrade <= 9) {
        setGrade(nextGrade);
        setGradeSelected(true);
      }
    }

    window.addEventListener("mission-grade-change", handleGradeChange);
    return () =>
      window.removeEventListener("mission-grade-change", handleGradeChange);
  }, []);

  return <>{contextLabel} &bull; {gradeSelected ? `KELAS ${grade}` : "PILIH KELAS"}</>;
}

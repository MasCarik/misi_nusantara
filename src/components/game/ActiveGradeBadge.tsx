"use client";

import { useEffect, useState } from "react";

export function ActiveGradeBadge({ initialGrade }: { initialGrade: number }) {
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

  return <>PETA AKTIF &bull; KELAS {grade}</>;
}

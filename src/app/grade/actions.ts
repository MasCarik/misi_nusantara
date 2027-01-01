"use server";

import { cookies } from "next/headers";
import { ACTIVE_GRADE_COOKIE, parseActiveGrade } from "@/lib/curriculum/active-grade";
import { createClient } from "@/lib/supabase/server";

export async function setActiveGradeAction(value: number) {
  const grade = parseActiveGrade(value);
  if (grade === null) return { ok: false as const };

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (user) {
    const { error } = await supabase.auth.updateUser({
      data: { ...user.user_metadata, preferred_grade: grade },
    });
    if (error) return { ok: false as const };
  }

  const cookieStore = await cookies();
  cookieStore.set(ACTIVE_GRADE_COOKIE, String(grade), {
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
  });
  return { ok: true as const, grade };
}

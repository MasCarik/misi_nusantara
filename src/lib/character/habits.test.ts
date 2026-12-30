import { describe, expect, it } from "vitest";
import { getHabitReflection, HABIT_REFLECTIONS } from "./habits";

describe("refleksi kebiasaan positif opsional", () => {
  it("menyediakan tujuh pilihan tanpa skor, streak, atau reward", () => {
    expect(HABIT_REFLECTIONS).toHaveLength(7);
    expect(new Set(HABIT_REFLECTIONS.map((habit) => habit.id)).size).toBe(7);
    for (const habit of HABIT_REFLECTIONS) {
      expect(habit.label.trim()).not.toBe("");
      expect(habit.prompt.trim()).not.toBe("");
      expect(habit).not.toHaveProperty("points");
      expect(habit).not.toHaveProperty("reward");
      expect(habit).not.toHaveProperty("streak");
    }
  });

  it("menerima pilihan yang dikenal dan mengabaikan id asing", () => {
    expect(getHabitReflection("learning")?.label).toBe("Meluangkan waktu untuk belajar");
    expect(getHabitReflection("unknown")).toBeNull();
  });
});

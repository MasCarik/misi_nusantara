"use client";

import { useEffect, useState } from "react";

function greetingForLocalTime(date: Date): string {
  const hour = date.getHours();
  if (hour >= 4 && hour < 11) return "Selamat pagi";
  if (hour >= 11 && hour < 15) return "Selamat siang";
  if (hour >= 15 && hour < 18) return "Selamat sore";
  return "Selamat malam";
}

export function TimeGreeting({ name }: { name: string }) {
  const [greeting, setGreeting] = useState("Halo");

  useEffect(() => {
    const updateGreeting = () => setGreeting(greetingForLocalTime(new Date()));
    updateGreeting();
    const interval = window.setInterval(updateGreeting, 60_000);
    return () => window.clearInterval(interval);
  }, []);

  const safeName = name.trim() || "Petualang";
  return <span aria-live="polite">{greeting}, {safeName}!</span>;
}

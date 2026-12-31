import type { CSSProperties } from "react";

const spritePosition = {
  explorer: "0% 0%",
  hornbill: "100% 0%",
  academy: "0% 100%",
  shield: "100% 100%",
} as const;

export type MissionActivityIcon = keyof typeof spritePosition;

export function MissionActivitySprite({
  variant,
  className,
}: {
  variant: MissionActivityIcon;
  className?: string;
}) {
  const style: CSSProperties = {
    backgroundImage: "url('/mission-icons/mission-activity-sprite.png')",
    backgroundPosition: spritePosition[variant],
    backgroundRepeat: "no-repeat",
    backgroundSize: "200% 200%",
  };

  return <span aria-hidden="true" className={`block shrink-0 ${className ?? ""}`} style={style} />;
}

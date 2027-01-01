import Image from "next/image";

const artwork = {
  flash: "/home-icons-3d/flash.webp",
  compass: "/home-icons-3d/compass.webp",
  academy: "/home-icons-3d/academy.webp",
  duel: "/home-icons-3d/duel.webp",
  shield: "/home-icons-3d/shield.webp",
  star: "/home-icons-3d/star.webp",
  coin: "/home-icons-3d/coin.webp",
  trophy: "/home-icons-3d/trophy.webp",
} as const;

export type Home3DIconName = keyof typeof artwork;

export function Home3DIcon({
  name,
  className = "h-10 w-10",
}: {
  name: Home3DIconName;
  className?: string;
}) {
  return (
    <Image
      src={artwork[name]}
      alt=""
      aria-hidden="true"
      width={512}
      height={512}
      sizes="(max-width: 640px) 48px, 56px"
      className={`object-contain drop-shadow-[0_3px_4px_rgba(10,26,28,.28)] ${className}`}
    />
  );
}

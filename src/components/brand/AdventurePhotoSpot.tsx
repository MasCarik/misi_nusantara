import Image from "next/image";

export function AdventurePhotoSpot() {
  return (
    <div className="animate-float-slow relative flex h-60 w-60 shrink-0 items-center justify-center sm:h-64 sm:w-64 lg:h-72 lg:w-72 xl:h-[26rem] xl:w-[26rem]">
      <Image
        src="/brand/nusantara-adventure-photospot.webp"
        alt="Empat petualang muda dengan ragam kain Nusantara berdiri di spot foto berlatar hutan, sungai, dan pegunungan tropis."
        width={1024}
        height={1024}
        preload
        className="relative z-10 h-full w-full object-contain drop-shadow-[0_18px_22px_rgba(0,0,0,.32)]"
      />
      <span className="absolute -bottom-1 z-20 rounded-full border border-amber-300/55 bg-gradient-to-b from-[#123d31] to-[#07271f] px-4 py-1.5 text-[10px] font-extrabold tracking-[0.16em] text-[#d8fa72] shadow-[0_8px_20px_rgba(0,0,0,.28)] sm:text-[11px]">
        SPOT PETUALANG NUSANTARA
      </span>
    </div>
  );
}

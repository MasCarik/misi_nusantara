import { AppHeader } from "@/components/layout/AppHeader";

type LoadingPage = "dashboard" | "profile" | "play";

const PAGE_LABEL: Record<LoadingPage, string> = {
  dashboard: "dasbor petualang",
  profile: "profil petualang",
  play: "peta misi",
};

export function NavigationLoading({ page }: { page: LoadingPage }) {
  const isPlay = page === "play";
  const isProfile = page === "profile";

  return (
    <>
      <AppHeader variant={isPlay ? "focus" : "solid"} />
      <main
        aria-busy="true"
        aria-label={`Memuat ${PAGE_LABEL[page]}`}
        className="mx-auto min-h-[calc(100vh-5rem)] max-w-6xl px-5 py-8 md:py-12"
      >
        <p role="status" className="sr-only">
          Sedang membuka {PAGE_LABEL[page]}…
        </p>
        <div className="animate-pulse">
          <div className={`rounded-[var(--radius-panel)] bg-surface-warm ${isPlay ? "h-44" : "h-52"}`} />
          <div className={`mt-8 h-8 w-2/5 rounded-lg bg-surface-warm ${isPlay ? "md:h-12" : ""}`} />
          <div className="mt-3 h-4 w-3/5 rounded-md bg-surface-warm" />

          {isPlay ? (
            <>
              <div className="mt-8 flex flex-wrap gap-3">
                {Array.from({ length: 6 }, (_, index) => (
                  <div key={index} className="h-11 w-24 rounded-full bg-surface-warm" />
                ))}
              </div>
              <div className="mt-8 h-40 rounded-3xl bg-surface-warm" />
              <div className="mt-8 grid gap-5 sm:grid-cols-2">
                <div className="h-48 rounded-3xl bg-surface-warm" />
                <div className="h-48 rounded-3xl bg-surface-warm" />
              </div>
            </>
          ) : isProfile ? (
            <div className="mt-8 h-72 rounded-3xl bg-surface-warm" />
          ) : (
            <>
              <div className="mt-8 grid gap-4 sm:grid-cols-3">
                <div className="h-32 rounded-2xl bg-surface-warm" />
                <div className="h-32 rounded-2xl bg-surface-warm" />
                <div className="h-32 rounded-2xl bg-surface-warm" />
              </div>
              <div className="mt-8 h-52 rounded-3xl bg-surface-warm" />
            </>
          )}
        </div>
      </main>
    </>
  );
}

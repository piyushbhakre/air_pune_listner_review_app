import type { StationBannerProps } from "./StationBannerModel";

export default function StationBannerView({
  station,
  isSubmitted,
  isAiring = true,
  broadcastDate,
  isScheduleLive = false,
  isRefreshingSchedule = false,
  onRefreshSchedule,
}: StationBannerProps) {
  return (
    <section
      className="w-full rounded-2xl border border-blue-100 p-4 shadow-sm sm:p-5"
      style={{ backgroundColor: "#ffffff", color: "#0f172a" }}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${
              isAiring ? "bg-red-50 text-red-600" : "bg-slate-100 text-slate-600"
            }`}
          >
            <span
              className={`h-2 w-2 rounded-full ${
                isAiring ? "animate-pulse bg-red-500" : "bg-slate-400"
              }`}
            />
            {isAiring ? "On Air" : "Not Airing"}
          </span>

          <span className="inline-flex items-center rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
            {station.frequency}
          </span>

          {broadcastDate && (
            <span className="inline-flex items-center rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700">
              {broadcastDate}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          {isSubmitted && (
            <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
              ✓ Review Submitted
            </span>
          )}

          {onRefreshSchedule && (
            <button
              type="button"
              onClick={onRefreshSchedule}
              disabled={isRefreshingSchedule}
              aria-label="Refresh live program schedule"
              className="inline-flex h-8 items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-2.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-blue-50 hover:text-blue-700 disabled:opacity-60"
            >
              <svg
                viewBox="0 0 24 24"
                className={`h-3.5 w-3.5 ${isRefreshingSchedule ? "animate-spin" : ""}`}
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M21 12a9 9 0 1 1-2.64-6.36" />
                <polyline points="21 3 21 9 15 9" />
              </svg>
              <span>{isScheduleLive ? "Sync" : "Check Live"}</span>
            </button>
          )}
        </div>
      </div>

      <h1
        className="mt-2.5 text-lg font-bold tracking-tight sm:text-xl"
        style={{ color: "#0b2a6f" }}
      >
        {station.name}
      </h1>
      <p className="mt-0.5 text-xs font-medium text-blue-600 sm:text-sm">
        {station.tagline}
      </p>
    </section>
  );
}

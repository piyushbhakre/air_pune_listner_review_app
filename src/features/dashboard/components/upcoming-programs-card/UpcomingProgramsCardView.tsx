import type { UpcomingProgramsCardProps } from "./UpcomingProgramsCardModel";

export default function UpcomingProgramsCardView({
  nextPrograms,
  nextRefreshAt,
  formatTimeRange,
}: UpcomingProgramsCardProps) {
  if (nextPrograms.length === 0) {
    return null;
  }

  return (
    <section
      className="flex w-full flex-col gap-3 rounded-2xl border border-blue-100 p-4 shadow-sm sm:p-5"
      style={{ backgroundColor: "#ffffff", color: "#0f172a" }}
      aria-label="Upcoming radio programs"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wide text-blue-600">
            Sliding Schedule
          </span>
          <h2
            className="text-base font-bold tracking-tight sm:text-lg"
            style={{ color: "#0b2a6f" }}
          >
            Up Next on Today&apos;s Cuesheet
          </h2>
        </div>

        {nextRefreshAt && (
          <span className="rounded-full bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700">
            Auto-updates at {nextRefreshAt}
          </span>
        )}
      </div>

      <div className="flex flex-col gap-2.5">
        {nextPrograms.map((item) => (
          <div
            key={item.programId}
            className="flex flex-col gap-2 rounded-xl border border-slate-100 bg-slate-50/80 p-3 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="min-w-0">
              <p className="truncate text-sm font-bold text-slate-900">
                {item.programName}
              </p>
              <p className="mt-0.5 truncate text-xs font-medium text-slate-600">
                Announcer: {item.announcerName}
              </p>
            </div>

            <span className="inline-flex w-fit shrink-0 items-center gap-1.5 rounded-lg border border-blue-100 bg-white px-2.5 py-1 text-xs font-semibold text-blue-800">
              <svg
                viewBox="0 0 24 24"
                className="h-3.5 w-3.5 shrink-0 text-blue-600"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <circle cx="12" cy="12" r="10" />
                <polyline points="12 6 12 12 16 14" />
              </svg>
              <span>{formatTimeRange(item.timeIn, item.timeOut)}</span>
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}

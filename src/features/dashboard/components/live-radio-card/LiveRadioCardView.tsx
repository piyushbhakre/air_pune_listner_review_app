"use client";

import type { LiveRadioCardProps } from "./LiveRadioCardModel";
import { useLiveRadioCard } from "./LiveRadioCardController";

export default function LiveRadioCardView({
  channelName,
  stationTitle,
  frequency,
  streamUrl,
  onAiringChange,
}: LiveRadioCardProps) {
  const {
    audioRef,
    status,
    isCheckingStream,
    isPlaying,
    isLoading,
    isNotAiring,
    volume,
    isMuted,
    error,
    togglePlay,
    handleVolumeChange,
    toggleMute,
  } = useLiveRadioCard(streamUrl, onAiringChange);

  const effectiveVolume = isMuted ? 0 : volume;

  const statusBadgeText = isNotAiring
    ? "Not Airing"
    : isPlaying
      ? "Live Streaming"
      : isLoading || isCheckingStream
        ? "Connecting..."
        : status === "paused"
          ? "Paused"
          : "Live Radio";

  return (
    <section
      className={`flex w-full flex-col gap-3.5 rounded-2xl border p-4 shadow-sm transition-colors sm:p-5 ${
        isNotAiring ? "border-red-200" : "border-blue-100"
      }`}
      style={{ backgroundColor: "#ffffff", color: "#0f172a" }}
      aria-label={`${channelName} live radio player`}
    >
      {/* Top Status & Frequency Row */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${
              isNotAiring
                ? "bg-red-50 text-red-600"
                : isPlaying
                  ? "bg-emerald-50 text-emerald-700"
                  : isLoading || isCheckingStream
                    ? "bg-amber-50 text-amber-700"
                    : "bg-slate-100 text-slate-600"
            }`}
          >
            <span
              className={`h-2 w-2 rounded-full ${
                isNotAiring
                  ? "bg-red-500"
                  : isPlaying
                    ? "animate-pulse bg-emerald-500"
                    : isLoading || isCheckingStream
                      ? "animate-ping bg-amber-500"
                      : "bg-slate-400"
              }`}
            />
            {statusBadgeText}
          </span>

          <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
            {frequency}
          </span>
        </div>

        {/* Animated Equalizer Indicator only when actively airing audio */}
        {isPlaying && !isNotAiring && (
          <div className="flex h-4 items-end gap-0.5" aria-hidden="true">
            <span className="h-2.5 w-1 animate-bounce rounded-full bg-blue-600 [animation-delay:-0.2s]" />
            <span className="h-4 w-1 animate-bounce rounded-full bg-sky-500 [animation-delay:-0.1s]" />
            <span className="h-3 w-1 animate-bounce rounded-full bg-blue-600" />
          </div>
        )}
      </div>

      {/* Main Channel Info + Play / Pause Button */}
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-wide text-blue-600">
            Listen Live
          </p>
          <h2
            className="truncate text-lg font-bold tracking-tight sm:text-xl"
            style={{ color: "#0b2a6f" }}
          >
            {channelName}
          </h2>
          <p className="truncate text-xs text-slate-500 sm:text-sm">{stationTitle}</p>
        </div>

        <button
          type="button"
          onClick={togglePlay}
          aria-label={isPlaying ? `Pause ${channelName}` : `Play ${channelName}`}
          className="inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-xl px-5 text-sm font-semibold text-white shadow-md shadow-blue-600/25 transition-all hover:brightness-110 active:scale-95"
          style={{
            backgroundImage: isPlaying
              ? "linear-gradient(90deg, #0f172a, #1e3a8a)"
              : "linear-gradient(90deg, #1d4ed8, #0ea5e9)",
          }}
        >
          {isPlaying || isLoading ? (
            <>
              <svg
                viewBox="0 0 24 24"
                className="h-5 w-5"
                fill="currentColor"
                aria-hidden="true"
              >
                <rect x="6" y="5" width="4" height="14" rx="1" />
                <rect x="14" y="5" width="4" height="14" rx="1" />
              </svg>
              <span>Pause</span>
            </>
          ) : (
            <>
              <svg
                viewBox="0 0 24 24"
                className="h-5 w-5"
                fill="currentColor"
                aria-hidden="true"
              >
                <polygon points="6 4 20 12 6 20 6 4" />
              </svg>
              <span>Play</span>
            </>
          )}
        </button>
      </div>

      {/* Volume Control Bar */}
      <div className="flex items-center gap-2.5 rounded-xl border border-slate-100 bg-slate-50/80 px-3 py-2">
        <button
          type="button"
          onClick={toggleMute}
          aria-label={isMuted || volume === 0 ? "Unmute radio" : "Mute radio"}
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-600 transition-colors hover:bg-white hover:text-blue-600"
        >
          {isMuted || volume === 0 ? (
            <svg
              viewBox="0 0 24 24"
              className="h-4 w-4"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
              <line x1="23" y1="9" x2="17" y2="15" />
              <line x1="17" y1="9" x2="23" y2="15" />
            </svg>
          ) : (
            <svg
              viewBox="0 0 24 24"
              className="h-4 w-4"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
              <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
              <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
            </svg>
          )}
        </button>

        <input
          type="range"
          min="0"
          max="1"
          step="0.05"
          aria-label="Radio volume"
          value={effectiveVolume}
          onChange={handleVolumeChange}
          className="h-1.5 w-full cursor-pointer accent-blue-600"
        />

        <span className="w-9 shrink-0 text-right text-xs font-semibold text-slate-600">
          {Math.round(effectiveVolume * 100)}%
        </span>
      </div>

      {isNotAiring && !error && (
        <p className="rounded-xl bg-amber-50 px-3 py-2 text-xs font-medium text-amber-800">
          {channelName} is currently not airing.
        </p>
      )}

      {error && (
        <p className="rounded-xl bg-red-50 px-3 py-2 text-xs font-medium text-red-600">
          {error}
        </p>
      )}

      {/* Hidden native audio element */}
      <audio ref={audioRef} preload="none" />
    </section>
  );
}

"use client";

import StarRatingView from "@/components/star-rating/StarRatingView";
import RemarkBoxView from "@/features/dashboard/components/remark-box/RemarkBoxView";
import type { ProgramReviewCardProps } from "./ProgramReviewCardModel";

export default function ProgramReviewCardView({
  stationName,
  cuesheetLive,
  isLoadingCuesheet,
  cuesheetError,
  program,
  formattedTimeSlot,
  review,
  onRatingChange,
  onCommentChange,
  onSubmit,
  onRetryCuesheet,
}: ProgramReviewCardProps) {
  if (isLoadingCuesheet) {
    return (
      <article
        className="flex w-full flex-col gap-3 rounded-2xl border border-blue-100 p-5 shadow-sm sm:p-6"
        style={{ backgroundColor: "#ffffff", color: "#0f172a" }}
      >
        <div className="h-4 w-32 animate-pulse rounded bg-slate-200" />
        <div className="h-7 w-56 animate-pulse rounded bg-slate-200" />
        <div className="h-20 w-full animate-pulse rounded-xl bg-slate-100" />
        <div className="h-20 w-full animate-pulse rounded-xl bg-slate-100" />
      </article>
    );
  }

  if (cuesheetError) {
    return (
      <article
        className="flex w-full flex-col items-start gap-3 rounded-2xl border border-red-200 p-5 shadow-sm sm:p-6"
        style={{ backgroundColor: "#ffffff", color: "#0f172a" }}
      >
        <span className="rounded-full bg-red-50 px-3 py-1 text-xs font-semibold text-red-700">
          Schedule Unavailable
        </span>
        <h2 className="text-lg font-bold" style={{ color: "#0b2a6f" }}>
          Unable to load live program schedule
        </h2>
        <p className="text-xs font-medium text-slate-600 sm:text-sm">{cuesheetError}</p>
        <button
          type="button"
          onClick={onRetryCuesheet}
          className="inline-flex h-12 items-center justify-center rounded-xl bg-blue-600 px-5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-blue-700"
        >
          Try Again
        </button>
      </article>
    );
  }

  if (!cuesheetLive || !program) {
    return (
      <article
        className="flex w-full flex-col items-start gap-3 rounded-2xl border border-blue-100 p-5 shadow-sm sm:p-6"
        style={{ backgroundColor: "#ffffff", color: "#0f172a" }}
      >
        <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-800">
          {cuesheetLive ? "Between Programs" : "No Live Cuesheet"}
        </span>
        <h2 className="text-lg font-bold sm:text-xl" style={{ color: "#0b2a6f" }}>
          No Live Program Active for Rating Right Now
        </h2>
        <p className="text-xs leading-relaxed text-slate-600 sm:text-sm">
          {cuesheetLive
            ? "There is no program scheduled in the current time window. This card will update automatically as soon as the next program starts."
            : "Today's broadcast cuesheet is not marked LIVE yet. You can still listen to the live radio stream above — the rating form will appear automatically once a live program starts."}
        </p>
        <button
          type="button"
          onClick={onRetryCuesheet}
          className="inline-flex h-12 items-center justify-center rounded-xl border border-blue-200 bg-blue-50 px-5 text-sm font-semibold text-blue-700 transition-colors hover:bg-blue-100"
        >
          Refresh Live Schedule
        </button>
      </article>
    );
  }

  const isLocked = review.submitted || review.submitting;

  return (
    <article
      className={`flex w-full flex-col gap-4 rounded-2xl border p-4 shadow-sm transition-colors sm:p-6 ${
        review.submitted ? "border-emerald-200" : "border-blue-100"
      }`}
      style={{ backgroundColor: "#ffffff", color: "#0f172a" }}
    >
      {/* Program Name, Announcer & Broadcast Time */}
      <div className="flex flex-col gap-3 border-b border-slate-100 pb-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <span className="text-xs font-semibold uppercase tracking-wide text-blue-600">
            Now Airing • Rate Live Program
          </span>
          <h2
            className="mt-0.5 text-xl font-bold tracking-tight sm:text-2xl"
            style={{ color: "#0b2a6f" }}
          >
            {program.programName}
          </h2>

          {/* Assigned Announcer Info */}
          <div className="mt-2 inline-flex max-w-full items-center gap-2 rounded-xl bg-slate-100/90 px-3 py-1.5 text-xs font-semibold text-slate-700 sm:text-sm">
            <svg
              viewBox="0 0 24 24"
              className="h-4 w-4 shrink-0 text-blue-600"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <rect x="9" y="3" width="6" height="11" rx="3" />
              <path d="M5 11a7 7 0 0 0 14 0M12 18v3M8 21h8" />
            </svg>
            <span className="truncate">Announcer: {program.announcerName}</span>
          </div>
        </div>

        {/* Program Time Slot */}
        <div className="inline-flex w-fit shrink-0 items-center gap-1.5 rounded-xl border border-blue-100 bg-blue-50/80 px-3.5 py-2 text-xs font-semibold text-blue-800 sm:text-sm">
          <svg
            viewBox="0 0 24 24"
            className="h-4 w-4 shrink-0 text-blue-600"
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
          <span>{formattedTimeSlot}</span>
        </div>
      </div>

      {/* Four 5-Star Rating Sections matching POST /api/user/reviews */}
      <div className="flex flex-col gap-3">
        <StarRatingView
          label="Program Rating"
          subtitle={`Content, relevance & quality of "${program.programName}"`}
          value={review.programRating}
          disabled={isLocked}
          onChange={(rating) => onRatingChange("programRating", rating)}
          error={review.errors.programRating}
        />

        <StarRatingView
          label="Announcer Overall Rating"
          subtitle={`Overall hosting & presentation by ${program.announcerName}`}
          value={review.announcerRating}
          disabled={isLocked}
          onChange={(rating) => onRatingChange("announcerRating", rating)}
          error={review.errors.announcerRating}
        />

        <StarRatingView
          label="Announcer Voice Rating"
          subtitle={`Voice quality, tone & pleasantness of ${program.announcerName}`}
          value={review.announcerVoiceRating}
          disabled={isLocked}
          onChange={(rating) => onRatingChange("announcerVoiceRating", rating)}
          error={review.errors.announcerVoiceRating}
        />

        <StarRatingView
          label="Announcer Vocal Rating"
          subtitle="Pronunciation, diction, modulation & vocal clarity"
          value={review.announcerVocalRating}
          disabled={isLocked}
          onChange={(rating) => onRatingChange("announcerVocalRating", rating)}
          error={review.errors.announcerVocalRating}
        />
      </div>

      {/* Optional Comment (up to 1000 chars per backend spec) */}
      <RemarkBoxView
        id={`review-comment-${program.programId}`}
        label="Listener Comment (Optional)"
        maxLength={1000}
        disabled={isLocked}
        value={review.comment}
        onChange={onCommentChange}
      />

      {/* API Error Alert */}
      {review.apiError && (
        <p
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-semibold text-red-700 sm:text-sm"
        >
          {review.apiError}
        </p>
      )}

      {/* Confirmation / Already-Reviewed Banner */}
      {review.submitted && (
        <p
          className={`rounded-xl px-3.5 py-2.5 text-xs font-semibold sm:text-sm ${
            review.alreadyReviewed
              ? "border border-amber-200 bg-amber-50 text-amber-800"
              : "border border-emerald-200 bg-emerald-50 text-emerald-700"
          }`}
        >
          {review.successMessage ||
            `Thank you! Your review for ${program.programName} (${stationName}) has been recorded.`}
          {review.reviewTimestamp ? ` • Recorded at ${review.reviewTimestamp}` : ""}
        </p>
      )}

      {/* Submit Button */}
      <button
        type="button"
        disabled={isLocked}
        onClick={onSubmit}
        className="h-12 w-full rounded-xl px-5 text-base font-semibold text-white shadow-md shadow-blue-600/25 transition-all hover:brightness-110 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-90"
        style={{
          backgroundImage: review.submitted
            ? "linear-gradient(90deg, #059669, #10b981)"
            : "linear-gradient(90deg, #1d4ed8, #0ea5e9)",
        }}
      >
        {review.submitting
          ? "Submitting Review..."
          : review.alreadyReviewed
            ? "Already Reviewed ✓"
            : review.submitted
              ? "Review Submitted ✓"
              : "Submit Review"}
      </button>
    </article>
  );
}

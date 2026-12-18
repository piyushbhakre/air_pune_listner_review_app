"use client";

import { useCallback, useEffect, useState } from "react";
import type { StationChannelId } from "@/components/channel-switcher/ChannelSwitcherModel";
import {
  CHANNEL_DISPLAY_NAMES,
  CHANNEL_STREAM_LINKS,
} from "@/constants/channelLinkConstant";
import rawProgramsData from "@/data/programs.json";
import { ApiClientError } from "@/lib/apiClient";
import { getSessionSnapshot } from "@/lib/auth/sessionStore";
import { fetchLiveCuesheet } from "@/lib/services/cuesheetApi";
import { submitUserReview } from "@/lib/services/reviewApi";
import type {
  LiveCuesheetData,
  ProgramReviewEntry,
  ProgramsDataFile,
  RatingCategoryKey,
  ReviewValidationErrors,
} from "./DashboardModel";

const PROGRAMS_DATA = rawProgramsData as ProgramsDataFile;
const FALLBACK_POLL_MS = 60_000; // Re-check every 60s when no LIVE cuesheet or no nextRefreshAt
const MIN_REFRESH_DELAY_MS = 5_000;
const MAX_REFRESH_DELAY_MS = 30 * 60 * 1000;

export const EMPTY_PROGRAM_REVIEW: ProgramReviewEntry = {
  programRating: 0,
  announcerRating: 0,
  announcerVoiceRating: 0,
  announcerVocalRating: 0,
  comment: "",
  submitting: false,
  submitted: false,
  alreadyReviewed: false,
  apiError: "",
  successMessage: "",
  errors: {},
};

function parseTime24ToMinutes(timeValue?: string | null): number | null {
  if (!timeValue) return null;
  const match = /^(\d{1,2}):(\d{2})$/.exec(timeValue.trim());
  if (!match) return null;
  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  if (hours < 0 || hours > 23 || minutes < 0 || minutes > 59) return null;
  return hours * 60 + minutes;
}

export function format24hTime(timeValue: string): string {
  const minutesTotal = parseTime24ToMinutes(timeValue);
  if (minutesTotal === null) return timeValue;
  const hours24 = Math.floor(minutesTotal / 60);
  const mins = minutesTotal % 60;
  const period = hours24 >= 12 ? "PM" : "AM";
  const hours12 = hours24 % 12 === 0 ? 12 : hours24 % 12;
  return `${String(hours12).padStart(2, "0")}:${String(mins).padStart(2, "0")} ${period}`;
}

export function formatProgramTimeRange(timeIn: string, timeOut: string): string {
  return `${format24hTime(timeIn)} – ${format24hTime(timeOut)}`;
}

export function computeRefreshDelayMs(
  currentTime?: string,
  nextRefreshAt?: string | null
): number {
  const currentMins = parseTime24ToMinutes(currentTime);
  const nextMins = parseTime24ToMinutes(nextRefreshAt);

  if (currentMins === null || nextMins === null) {
    return FALLBACK_POLL_MS;
  }

  const diffMinutes = nextMins - currentMins;
  if (diffMinutes <= 0) {
    return MIN_REFRESH_DELAY_MS;
  }

  // Add +2s buffer so server clock has crossed nextRefreshAt
  const rawMs = diffMinutes * 60 * 1000 + 2_000;
  return Math.min(Math.max(rawMs, MIN_REFRESH_DELAY_MS), MAX_REFRESH_DELAY_MS);
}

export function validateReviewRatings(review: ProgramReviewEntry): ReviewValidationErrors {
  const errors: ReviewValidationErrors = {};
  if (review.programRating < 1 || review.programRating > 5) {
    errors.programRating = "Please rate the program (1–5 stars).";
  }
  if (review.announcerRating < 1 || review.announcerRating > 5) {
    errors.announcerRating = "Please give an overall announcer rating (1–5 stars).";
  }
  if (review.announcerVoiceRating < 1 || review.announcerVoiceRating > 5) {
    errors.announcerVoiceRating = "Please rate the announcer's voice (1–5 stars).";
  }
  if (review.announcerVocalRating < 1 || review.announcerVocalRating > 5) {
    errors.announcerVocalRating = "Please rate the announcer's vocal delivery (1–5 stars).";
  }
  return errors;
}

function buildReviewKey(cuesheetId: string | null, programId?: string | null): string | null {
  if (!cuesheetId || !programId) return null;
  return `${cuesheetId}:${programId}`;
}

function getReviewedStorageKey(): string | null {
  const user = getSessionSnapshot();
  return user ? `air_reviewed_programs_${user.id}` : null;
}

function readCachedReviewedKeys(): Record<string, boolean> {
  if (typeof window === "undefined") return {};
  const storageKey = getReviewedStorageKey();
  if (!storageKey) return {};

  try {
    const raw = window.sessionStorage.getItem(storageKey);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, boolean>;
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

function saveReviewedKeyToCache(reviewKey: string): void {
  if (typeof window === "undefined") return;
  const storageKey = getReviewedStorageKey();
  if (!storageKey) return;

  try {
    const existing = readCachedReviewedKeys();
    existing[reviewKey] = true;
    window.sessionStorage.setItem(storageKey, JSON.stringify(existing));
  } catch {
    // Ignore sessionStorage errors
  }
}

export function useDashboard() {
  const [activeChannel, setActiveChannel] = useState<StationChannelId>("pune-primary");
  const [airingByChannel, setAiringByChannel] = useState<
    Partial<Record<StationChannelId, boolean>>
  >({});

  const [cuesheet, setCuesheet] = useState<LiveCuesheetData | null>(null);
  const [isLoadingCuesheet, setIsLoadingCuesheet] = useState(true);
  const [isRefreshingSchedule, setIsRefreshingSchedule] = useState(false);
  const [cuesheetError, setCuesheetError] = useState("");

  const [reviewsByProgramKey, setReviewsByProgramKey] = useState<
    Record<string, ProgramReviewEntry>
  >({});

  const loadLiveCuesheet = useCallback(async (signal?: AbortSignal) => {
    try {
      const data = await fetchLiveCuesheet(undefined, signal);
      if (signal?.aborted) return;

      setCuesheet(data);
      setCuesheetError("");

      // Restore already-submitted status for active user from sessionStorage if present
      const key = buildReviewKey(data.cuesheetId, data.currentProgram?.programId);
      if (key) {
        const cachedReviewed = readCachedReviewedKeys();
        if (cachedReviewed[key]) {
          setReviewsByProgramKey((prev) => {
            if (prev[key]?.submitted) return prev;
            return {
              ...prev,
              [key]: {
                ...(prev[key] ?? EMPTY_PROGRAM_REVIEW),
                submitted: true,
                successMessage: "Your review for this live program has been submitted.",
              },
            };
          });
        }
      }
    } catch (err) {
      if (signal?.aborted) return;
      if (err instanceof ApiClientError) {
        setCuesheetError(err.message);
      } else {
        setCuesheetError("Failed to fetch live broadcast cuesheet.");
      }
    } finally {
      if (!signal?.aborted) {
        setIsLoadingCuesheet(false);
        setIsRefreshingSchedule(false);
      }
    }
  }, []);

  // Initial fetch on mount
  useEffect(() => {
    const controller = new AbortController();
    void loadLiveCuesheet(controller.signal);
    return () => {
      controller.abort();
    };
  }, [loadLiveCuesheet]);

  // Sliding-window automatic refresh at nextRefreshAt
  useEffect(() => {
    if (isLoadingCuesheet) return;

    const delayMs = computeRefreshDelayMs(
      cuesheet?.currentTime,
      cuesheet?.nextRefreshAt
    );

    const timer = window.setTimeout(() => {
      void loadLiveCuesheet();
    }, delayMs);

    return () => {
      window.clearTimeout(timer);
    };
  }, [cuesheet, isLoadingCuesheet, loadLiveCuesheet]);

  const handleRefreshSchedule = () => {
    setIsRefreshingSchedule(true);
    void loadLiveCuesheet();
  };

  const currentStation = PROGRAMS_DATA.stations[activeChannel];
  const currentChannelName = CHANNEL_DISPLAY_NAMES[activeChannel];
  const currentStreamUrl = CHANNEL_STREAM_LINKS[activeChannel];
  const isCurrentChannelAiring = airingByChannel[activeChannel] ?? true;

  const currentProgram = cuesheet?.currentProgram ?? null;
  const nextPrograms = cuesheet?.nextPrograms ?? [];
  const activeReviewKey = buildReviewKey(
    cuesheet?.cuesheetId ?? null,
    currentProgram?.programId
  );

  const currentReview = activeReviewKey
    ? reviewsByProgramKey[activeReviewKey] ?? EMPTY_PROGRAM_REVIEW
    : EMPTY_PROGRAM_REVIEW;

  const formattedCurrentTimeSlot = currentProgram
    ? formatProgramTimeRange(currentProgram.timeIn, currentProgram.timeOut)
    : "";

  const handleSelectChannel = (channel: StationChannelId) => {
    setActiveChannel(channel);
    setAiringByChannel((prev) => ({ ...prev, [channel]: true }));
  };

  const handleAiringChange = (isAiring: boolean) => {
    setAiringByChannel((prev) => ({ ...prev, [activeChannel]: isAiring }));
  };

  const handleRatingChange = (key: RatingCategoryKey, rating: number) => {
    if (!activeReviewKey) return;

    setReviewsByProgramKey((prev) => {
      const current = prev[activeReviewKey] ?? EMPTY_PROGRAM_REVIEW;
      if (current.submitted || current.submitting) return prev;

      const nextErrors = { ...current.errors };
      delete nextErrors[key];

      return {
        ...prev,
        [activeReviewKey]: {
          ...current,
          [key]: rating,
          apiError: "",
          errors: nextErrors,
        },
      };
    });
  };

  const handleCommentChange = (comment: string) => {
    if (!activeReviewKey) return;

    setReviewsByProgramKey((prev) => {
      const current = prev[activeReviewKey] ?? EMPTY_PROGRAM_REVIEW;
      if (current.submitted || current.submitting) return prev;

      return {
        ...prev,
        [activeReviewKey]: {
          ...current,
          comment,
          apiError: "",
        },
      };
    });
  };

  const handleSubmitReview = async () => {
    if (!cuesheet?.cuesheetId || !currentProgram || !activeReviewKey) {
      return;
    }

    if (currentReview.submitted || currentReview.submitting) {
      return;
    }

    const foundErrors = validateReviewRatings(currentReview);
    if (Object.keys(foundErrors).length > 0) {
      setReviewsByProgramKey((prev) => ({
        ...prev,
        [activeReviewKey]: {
          ...currentReview,
          apiError: "",
          errors: foundErrors,
        },
      }));
      return;
    }

    // Verify active user snapshot before submitting
    const activeUser = getSessionSnapshot();
    if (!activeUser) {
      setReviewsByProgramKey((prev) => ({
        ...prev,
        [activeReviewKey]: {
          ...currentReview,
          apiError: "Your session expired. Please log in again.",
        },
      }));
      return;
    }

    setReviewsByProgramKey((prev) => ({
      ...prev,
      [activeReviewKey]: {
        ...currentReview,
        submitting: true,
        apiError: "",
        errors: {},
      },
    }));

    const trimmedComment = currentReview.comment.trim();

    try {
      const response = await submitUserReview({
        cuesheetId: cuesheet.cuesheetId,
        programId: currentProgram.programId,
        ...(currentProgram.announcerId
          ? { announcerId: currentProgram.announcerId }
          : {}),
        programRating: currentReview.programRating,
        announcerRating: currentReview.announcerRating,
        announcerVoiceRating: currentReview.announcerVoiceRating,
        announcerVocalRating: currentReview.announcerVocalRating,
        ...(trimmedComment ? { comment: trimmedComment } : {}),
      });

      saveReviewedKeyToCache(activeReviewKey);

      setReviewsByProgramKey((prev) => ({
        ...prev,
        [activeReviewKey]: {
          ...currentReview,
          submitting: false,
          submitted: true,
          alreadyReviewed: false,
          apiError: "",
          successMessage:
            response.message ||
            `Thank you, ${activeUser.name}! Your review for "${currentProgram.programName}" has been submitted.`,
          reviewTimestamp: response.data?.reviewTime,
          errors: {},
        },
      }));
    } catch (err) {
      if (err instanceof ApiClientError && err.status === 409) {
        // 409 Conflict: User already submitted a review for this program
        saveReviewedKeyToCache(activeReviewKey);

        setReviewsByProgramKey((prev) => ({
          ...prev,
          [activeReviewKey]: {
            ...currentReview,
            submitting: false,
            submitted: true,
            alreadyReviewed: true,
            apiError: "",
            successMessage:
              err.message ||
              "You have already submitted a review for this program.",
            errors: {},
          },
        }));
        return;
      }

      const errorMessage =
        err instanceof ApiClientError
          ? err.message
          : "Unable to submit review right now. Please try again.";

      setReviewsByProgramKey((prev) => ({
        ...prev,
        [activeReviewKey]: {
          ...currentReview,
          submitting: false,
          apiError: errorMessage,
        },
      }));
    }
  };

  return {
    activeChannel,
    setActiveChannel: handleSelectChannel,
    currentStation,
    currentChannelName,
    currentStreamUrl,
    isCurrentChannelAiring,
    cuesheet,
    isLoadingCuesheet,
    isRefreshingSchedule,
    cuesheetError,
    currentProgram,
    nextPrograms,
    formattedCurrentTimeSlot,
    currentReview,
    formatTimeRange: formatProgramTimeRange,
    handleRefreshSchedule,
    handleAiringChange,
    handleRatingChange,
    handleCommentChange,
    handleSubmitReview,
  };
}

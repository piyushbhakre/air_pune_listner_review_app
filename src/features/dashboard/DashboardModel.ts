import type { StationChannelId } from "@/components/channel-switcher/ChannelSwitcherModel";
import type {
  LiveCuesheetData,
  LiveCuesheetProgram,
} from "@/lib/services/cuesheetApi";

export type { LiveCuesheetData, LiveCuesheetProgram };

export interface StationMetadata {
  id: StationChannelId;
  name: string;
  tagline: string;
  frequency: string;
  description: string;
}

export interface ProgramsDataFile {
  stations: Record<StationChannelId, StationMetadata>;
}

export type RatingCategoryKey =
  | "programRating"
  | "announcerRating"
  | "announcerVoiceRating"
  | "announcerVocalRating";

export type ReviewValidationErrors = Partial<Record<RatingCategoryKey, string>>;

export interface ProgramReviewEntry {
  programRating: number;
  announcerRating: number;
  announcerVoiceRating: number;
  announcerVocalRating: number;
  comment: string;
  submitting: boolean;
  submitted: boolean;
  alreadyReviewed: boolean;
  apiError: string;
  successMessage: string;
  reviewTimestamp?: string;
  errors: ReviewValidationErrors;
}

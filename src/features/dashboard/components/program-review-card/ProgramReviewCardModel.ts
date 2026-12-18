import type {
  LiveCuesheetProgram,
  ProgramReviewEntry,
  RatingCategoryKey,
} from "@/features/dashboard/DashboardModel";

export interface ProgramReviewCardProps {
  stationName: string;
  cuesheetLive: boolean;
  isLoadingCuesheet: boolean;
  cuesheetError: string;
  program: LiveCuesheetProgram | null;
  formattedTimeSlot: string;
  review: ProgramReviewEntry;
  onRatingChange: (key: RatingCategoryKey, rating: number) => void;
  onCommentChange: (comment: string) => void;
  onSubmit: () => void;
  onRetryCuesheet: () => void;
}

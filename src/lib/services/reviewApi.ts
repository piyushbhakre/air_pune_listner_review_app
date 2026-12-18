import { apiClient } from "@/lib/apiClient";

export interface SubmitReviewRequestPayload {
  cuesheetId: string;
  programId: string;
  announcerId?: string;
  programRating: number;
  announcerRating: number;
  announcerVoiceRating: number;
  announcerVocalRating: number;
  comment?: string;
}

export interface SubmittedReviewRecord {
  id: string;
  userId: string;
  cuesheetId: string;
  programId: string;
  programName: string;
  announcerId: string;
  announcerName: string;
  broadcastDate: string;
  programRating: number;
  announcerRating: number;
  announcerVoiceRating: number;
  announcerVocalRating: number;
  comment?: string | null;
  reviewDate: string;
  reviewTime: string;
  createdAt: string;
}

export interface SubmitReviewResponsePayload {
  message: string;
  data: SubmittedReviewRecord;
}

export async function submitUserReview(
  payload: SubmitReviewRequestPayload
): Promise<SubmitReviewResponsePayload> {
  return apiClient.post<SubmitReviewResponsePayload>("/user/reviews", payload);
}

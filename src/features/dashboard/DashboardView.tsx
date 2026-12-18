"use client";

import AppBarView from "@/components/app-bar/AppBarView";
import LiveRadioCardView from "@/features/dashboard/components/live-radio-card/LiveRadioCardView";
import StationBannerView from "@/features/dashboard/components/station-banner/StationBannerView";
import ProgramReviewCardView from "@/features/dashboard/components/program-review-card/ProgramReviewCardView";
import UpcomingProgramsCardView from "@/features/dashboard/components/upcoming-programs-card/UpcomingProgramsCardView";
import { useDashboard } from "./DashboardController";

export default function DashboardView() {
  const {
    activeChannel,
    setActiveChannel,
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
    formatTimeRange,
    handleRefreshSchedule,
    handleAiringChange,
    handleRatingChange,
    handleCommentChange,
    handleSubmitReview,
  } = useDashboard();

  return (
    <div
      className="flex min-h-dvh w-full flex-col"
      style={{ backgroundColor: "#f8fafc", color: "#0f172a" }}
    >
      <AppBarView activeChannel={activeChannel} onChannelChange={setActiveChannel} />

      <main className="mx-auto flex w-full max-w-xl flex-1 flex-col gap-4 px-3.5 py-4 sm:px-6 sm:py-7">
        <StationBannerView
          station={currentStation}
          isSubmitted={currentReview.submitted}
          isAiring={isCurrentChannelAiring}
          broadcastDate={cuesheet?.broadcastDate}
          isScheduleLive={Boolean(cuesheet?.live)}
          isRefreshingSchedule={isRefreshingSchedule}
          onRefreshSchedule={handleRefreshSchedule}
        />

        <LiveRadioCardView
          key={activeChannel}
          channelName={currentChannelName}
          stationTitle={currentStation.name}
          frequency={currentStation.frequency}
          streamUrl={currentStreamUrl}
          onAiringChange={handleAiringChange}
        />

        <ProgramReviewCardView
          stationName={currentStation.name}
          cuesheetLive={Boolean(cuesheet?.live)}
          isLoadingCuesheet={isLoadingCuesheet}
          cuesheetError={cuesheetError}
          program={currentProgram}
          formattedTimeSlot={formattedCurrentTimeSlot}
          review={currentReview}
          onRatingChange={handleRatingChange}
          onCommentChange={handleCommentChange}
          onSubmit={handleSubmitReview}
          onRetryCuesheet={handleRefreshSchedule}
        />

        <UpcomingProgramsCardView
          nextPrograms={nextPrograms}
          nextRefreshAt={cuesheet?.nextRefreshAt}
          formatTimeRange={formatTimeRange}
        />
      </main>
    </div>
  );
}

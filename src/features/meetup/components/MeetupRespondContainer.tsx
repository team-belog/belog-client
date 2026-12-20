"use client";

import { useRouter } from "next/navigation";

import MeetupRespondView from "@/features/meetup/components/MeetupRespondView";
import { useDatePoll } from "@/features/meetup/hooks/useDatePoll";
import { useDatePollResults } from "@/features/meetup/hooks/useDatePollResults";
import { useMeetingMembers } from "@/features/meetup/hooks/useMeetingMembers";
import { useSubmitDatePollResponse } from "@/features/meetup/hooks/useSubmitDatePollResponse";
import { useTrackView } from "@/hooks/useTrackView";

export default function MeetupRespondContainer({
  meetingId,
  isHost,
  isEdit,
}: {
  meetingId: number;
  isHost: boolean;
  isEdit: boolean;
}) {
  const router = useRouter();
  const datePoll = useDatePoll(meetingId, { refetchOnMount: "always" });
  const results = useDatePollResults(meetingId, {
    refetchOnMount: "always",
  });
  const members = useMeetingMembers(meetingId);
  const submitResponse = useSubmitDatePollResponse(meetingId);

  useTrackView(
    "Date Poll Viewed",
    datePoll.data ? { meeting_id: String(meetingId) } : null,
  );

  if (
    datePoll.isPending ||
    results.isPending ||
    members.isPending ||
    !datePoll.isFetchedAfterMount ||
    !results.isFetchedAfterMount
  ) {
    return (
      <p className="pretendard-m-15 pt-[25px] text-center text-sub-gray-2">
        불러오는 중...
      </p>
    );
  }

  if (datePoll.isError || results.isError || members.isError) {
    const error = datePoll.error ?? results.error ?? members.error;
    const handleRetry = () => {
      if (datePoll.isError) datePoll.refetch();
      if (results.isError) results.refetch();
      if (members.isError) members.refetch();
    };

    return (
      <div className="flex flex-col items-center gap-3 pt-[25px]">
        <p className="pretendard-m-15 text-sub-gray-2">{error?.message}</p>
        <button
          type="button"
          onClick={handleRetry}
          className="pretendard-m-15 text-main-black underline"
        >
          다시 시도
        </button>
      </div>
    );
  }

  const myMemberId = members.data.items.find(
    (member) => member.isMe,
  )?.groupMemberId;
  const initialSelectedIds = results.data.candidateDateResults
    .filter((result) =>
      result.availableMembers.some(
        (member) => member.groupMemberId === myMemberId,
      ),
    )
    .map((result) => result.candidateDateRangeId);

  const handleSuccess = () => {
    if (isEdit) {
      router.back();
    } else if (isHost) {
      router.replace(`/meetup/${meetingId}/status?role=host`);
    } else {
      router.replace(`/meetup/${meetingId}/status`);
    }
  };

  return (
    <MeetupRespondView
      candidateDateRanges={datePoll.data.candidateDateRanges}
      totalParticipantCount={results.data.totalParticipantCount}
      respondedParticipantCount={results.data.respondedParticipantCount}
      initialSelectedIds={initialSelectedIds}
      allowEmpty={isEdit}
      isSubmitting={submitResponse.isPending}
      submitErrorMessage={submitResponse.error?.message}
      onSubmit={(candidateDateRangeIds) =>
        submitResponse.mutate(
          { candidateDateRangeIds },
          { onSuccess: handleSuccess },
        )
      }
    />
  );
}

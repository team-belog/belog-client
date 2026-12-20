"use client";

import {
  addDays,
  compareAsc,
  differenceInCalendarDays,
  format,
  isBefore,
  parseISO,
  startOfDay,
} from "date-fns";
import { useRouter } from "next/navigation";

import BackHeader from "@/components/layout/BackHeader";
import Divider from "@/components/layout/Divider";
import StepProgressBar from "@/components/ui/StepProgressBar";
import MeetupStep4Coordinate from "@/features/meetup/components/steps/MeetupStep4Coordinate";
import { useDatePoll } from "@/features/meetup/hooks/useDatePoll";
import { useUpdateCandidateDates } from "@/features/meetup/hooks/useUpdateCandidateDates";

const API_DATE_FORMAT = "yyyy-MM-dd";
const TOTAL_STEPS = 4;

export default function MeetupCandidateEditContainer({
  meetingId,
}: {
  meetingId: number;
}) {
  const router = useRouter();
  const datePoll = useDatePoll(meetingId);
  const updateCandidates = useUpdateCandidateDates(meetingId);

  const renderBody = () => {
    if (datePoll.isPending) {
      return (
        <p className="pretendard-m-15 pt-[25px] text-center text-sub-gray-2">
          불러오는 중...
        </p>
      );
    }

    if (datePoll.isError) {
      return (
        <div className="flex flex-col items-center gap-3 pt-[25px]">
          <p className="pretendard-m-15 text-sub-gray-2">
            {datePoll.error.message}
          </p>
          <button
            type="button"
            onClick={() => datePoll.refetch()}
            className="pretendard-m-15 text-main-black underline"
          >
            다시 시도
          </button>
        </div>
      );
    }

    const ranges = datePoll.data.candidateDateRanges;
    const nights = ranges[0]
      ? differenceInCalendarDays(
          parseISO(ranges[0].endDate),
          parseISO(ranges[0].startDate),
        )
      : 0;
    const today = startOfDay(new Date());
    const initialStartDates = ranges
      .map((range) => parseISO(range.startDate))
      .filter((startDate) => !isBefore(startDate, today))
      .sort(compareAsc);

    const handleSubmit = (startDates: Date[]) => {
      const dateRanges = [...startDates].sort(compareAsc).map((startDate) => ({
        startDate: format(startDate, API_DATE_FORMAT),
        endDate: format(addDays(startDate, nights), API_DATE_FORMAT),
      }));

      updateCandidates.mutate(
        { dateRanges },
        { onSuccess: () => router.back() },
      );
    };

    return (
      <MeetupStep4Coordinate
        nights={nights}
        initialStartDates={initialStartDates}
        isSubmitting={updateCandidates.isPending}
        errorMessage={updateCandidates.error?.message}
        submitLabel="수정하기"
        submittingLabel="수정 중..."
        onSubmit={handleSubmit}
      />
    );
  };

  return (
    <main className="pt-[60px]">
      <BackHeader title="후보 날짜 수정" />
      <Divider />
      <StepProgressBar current={TOTAL_STEPS} total={TOTAL_STEPS} />
      {renderBody()}
    </main>
  );
}

"use client";

import { isSameDay } from "date-fns";

import CalendarGrid from "@/components/layout/CalendarGrid";
import CalendarMonthNav from "@/components/layout/CalendarMonthNav";
import CalendarWeekdays from "@/components/layout/CalendarWeekdays";
import Button from "@/components/ui/Button";
import {
  MAX_CANDIDATE_COUNT,
  useMeetupCandidateDatesPicker,
} from "@/features/meetup/hooks/useMeetupCandidateDatesPicker";

const MIN_CANDIDATE_COUNT = 2;

interface MeetupStep4CoordinateProps {
  nights: number | null;
  isSubmitting: boolean;
  errorMessage?: string;
  initialStartDates?: Date[];
  submitLabel?: string;
  submittingLabel?: string;
  onSubmit: (startDates: Date[]) => void;
}

export default function MeetupStep4Coordinate({
  nights,
  isSubmitting,
  errorMessage,
  initialStartDates,
  submitLabel = "멤버에게 물어보기",
  submittingLabel = "보내는 중...",
  onSubmit,
}: MeetupStep4CoordinateProps) {
  const {
    monthLabel,
    days,
    selectedDates,
    goToPrevMonth,
    goToNextMonth,
    toggleDate,
  } = useMeetupCandidateDatesPicker(
    nights,
    initialStartDates?.[0],
    initialStartDates,
  );

  const isUnchanged =
    initialStartDates !== undefined &&
    selectedDates.length === initialStartDates.length &&
    selectedDates.every((date) =>
      initialStartDates.some((initial) => isSameDay(initial, date)),
    );

  return (
    <div className="flex flex-col gap-6 px-4 pb-[114px] pt-3">
      <div className="flex items-center justify-between">
        <h1 className="pretendard-sb-18 text-main-black">
          후보 날짜를 선택해주세요
        </h1>
        <span className="pretendard-sb-18 text-main-mint">
          {selectedDates.length}/{MAX_CANDIDATE_COUNT}
        </span>
      </div>

      <div className="flex flex-col gap-[22px]">
        <CalendarMonthNav
          label={monthLabel}
          onPrev={goToPrevMonth}
          onNext={goToNextMonth}
        />
        <div className="flex flex-col gap-[15px]">
          <CalendarWeekdays />
          <CalendarGrid days={days} onSelectDate={toggleDate} variant="block" />
        </div>
      </div>

      <div className="fixed bottom-0 left-0 right-0 bg-white">
        {errorMessage && (
          <p className="pretendard-m-12 mb-2 text-center text-red-500">
            {errorMessage}
          </p>
        )}
        <Button
          variant="primary"
          disabled={
            selectedDates.length < MIN_CANDIDATE_COUNT ||
            isUnchanged ||
            isSubmitting
          }
          onClick={() => onSubmit(selectedDates)}
        >
          {isSubmitting ? submittingLabel : submitLabel}
        </Button>
      </div>
    </div>
  );
}

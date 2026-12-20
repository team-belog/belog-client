"use client";

import Image from "next/image";
import { useState } from "react";

import BackHeader from "@/components/layout/BackHeader";
import Divider from "@/components/layout/Divider";
import Button from "@/components/ui/Button";
import type { CandidateDateRange } from "@/features/meetup/types";
import { formatKoreanDateRange } from "@/lib/date";

type MeetupRespondViewProps = {
  candidateDateRanges: CandidateDateRange[];
  totalParticipantCount: number;
  respondedParticipantCount: number;
  initialSelectedIds: number[];
  allowEmpty: boolean;
  isSubmitting: boolean;
  submitErrorMessage?: string;
  onSubmit: (candidateDateRangeIds: number[]) => void;
};

export default function MeetupRespondView({
  candidateDateRanges,
  totalParticipantCount,
  respondedParticipantCount,
  initialSelectedIds,
  allowEmpty,
  isSubmitting,
  submitErrorMessage,
  onSubmit,
}: MeetupRespondViewProps) {
  const [selected, setSelected] = useState<number[]>(initialSelectedIds);

  const toggle = (candidateId: number) =>
    setSelected((prev) =>
      prev.includes(candidateId)
        ? prev.filter((id) => id !== candidateId)
        : [...prev, candidateId],
    );

  return (
    <main className="flex min-h-screen flex-col pb-[114px] pt-[60px]">
      <BackHeader title="가능한 날짜 선택" />
      <Divider />

      <p className="pretendard-sb-20 px-4 pt-[25px] leading-[30px] text-main-black">
        현재까지 {totalParticipantCount}명 중
        <br />
        <span className="text-main-mint">{respondedParticipantCount}</span>
        명이 응답했어요
      </p>

      <ul className="mt-[40px] flex flex-col gap-[10px] px-4">
        {candidateDateRanges.map((range) => {
          const checked = selected.includes(range.id);
          return (
            <li key={range.id}>
              <button
                type="button"
                role="checkbox"
                aria-checked={checked}
                onClick={() => toggle(range.id)}
                className="flex h-[57px] w-full items-center justify-between rounded-[12px] bg-main-cool-gray px-[22px]"
              >
                <span className="pretendard-sb-16 text-main-black">
                  {formatKoreanDateRange(range)}
                </span>
                {checked ? (
                  <Image
                    src="/icons/meetup/checkbox-on.svg"
                    alt=""
                    width={26}
                    height={26}
                  />
                ) : (
                  <span className="size-[26px] rounded-[5px] border border-sub-gray-3 bg-[#FBFCFE]" />
                )}
              </button>
            </li>
          );
        })}
      </ul>

      {submitErrorMessage && (
        <p className="pretendard-m-12 px-4 pt-[10px] text-red-500">
          {submitErrorMessage}
        </p>
      )}

      <Button
        variant="primary"
        disabled={isSubmitting || (!allowEmpty && selected.length === 0)}
        onClick={() => onSubmit(selected)}
        className="fixed bottom-0 left-0 right-0"
      >
        응답 완료
      </Button>
    </main>
  );
}

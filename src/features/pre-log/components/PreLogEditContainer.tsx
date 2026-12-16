"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useQueryClient, type InfiniteData } from "@tanstack/react-query";

import PreLogAddView from "@/features/pre-log/components/PreLogAddView";
import { preLogKeys } from "@/features/pre-log/hooks/preLogKeys";
import type { PreLogPlansData } from "@/features/pre-log/types";

interface PreLogEditContainerProps {
  meetingId: number;
  planId: number;
}

export default function PreLogEditContainer({
  meetingId,
  planId,
}: PreLogEditContainerProps) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [plan] = useState(() =>
    queryClient
      .getQueriesData<InfiniteData<PreLogPlansData>>({
        queryKey: preLogKeys.allPlans(meetingId),
      })
      .flatMap(([, data]) => data?.pages.flatMap((page) => page.items) ?? [])
      .find((item) => item.planId === planId),
  );

  if (!plan) {
    return (
      <div className="flex flex-col items-center gap-3 pt-[25px]">
        <p className="pretendard-m-15 text-sub-gray-2">
          계획 정보를 불러올 수 없어요
        </p>
        <button
          type="button"
          onClick={() => router.replace(`/pre-log?meetingId=${meetingId}`)}
          className="pretendard-m-15 text-main-black underline"
        >
          목록으로 돌아가기
        </button>
      </div>
    );
  }

  return (
    <PreLogAddView
      headerTitle="계획 수정"
      submitLabel="수정"
      initialPlan={plan}
    />
  );
}

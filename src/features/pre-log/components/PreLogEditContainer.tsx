"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useQueryClient, type InfiniteData } from "@tanstack/react-query";

import PreLogAddView from "@/features/pre-log/components/PreLogAddView";
import { preLogKeys } from "@/features/pre-log/hooks/preLogKeys";
import { usePreLogPlanDetail } from "@/features/pre-log/hooks/usePreLogPlanDetail";
import { useUpdatePreLogPlan } from "@/features/pre-log/hooks/useUpdatePreLogPlan";
import type {
  CreatePreLogPlanRequest,
  PreLogPlansData,
} from "@/features/pre-log/types";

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
  const updatePlan = useUpdatePreLogPlan(planId);
  const { data, isPending, error, refetch } = usePreLogPlanDetail(planId);
  const [listPlan] = useState(() =>
    queryClient
      .getQueriesData<InfiniteData<PreLogPlansData>>({
        queryKey: preLogKeys.allPlans(meetingId),
      })
      .flatMap(([, plans]) => plans?.pages.flatMap((page) => page.items) ?? [])
      .find((item) => item.planId === planId),
  );
  const hasNoAddress =
    listPlan?.type === "LOCATION" && !listPlan.content?.trim();

  const handleSubmit = (body: CreatePreLogPlanRequest) => {
    const { category, title } = body;

    updatePlan.mutate(
      body.type === "LOCATION"
        ? { category, title, url: body.url }
        : { category, title, content: body.content },
      { onSuccess: () => router.back() },
    );
  };

  if (isPending) {
    return (
      <p className="pretendard-m-15 pt-[25px] text-center text-sub-gray-2">
        불러오는 중...
      </p>
    );
  }

  if (!data || !data.canEdit) {
    return (
      <div className="flex flex-col items-center gap-3 pt-[25px]">
        <p className="pretendard-m-15 text-sub-gray-2">
          {data ? "계획 작성자만 수정할 수 있어요" : error?.message}
        </p>
        <div className="flex gap-4">
          {!data && (
            <button
              type="button"
              onClick={() => refetch()}
              className="pretendard-m-15 text-main-black underline"
            >
              다시 시도
            </button>
          )}
          <button
            type="button"
            onClick={() => router.replace(`/pre-log?meetingId=${meetingId}`)}
            className="pretendard-m-15 text-main-black underline"
          >
            목록으로 돌아가기
          </button>
        </div>
      </div>
    );
  }

  return (
    <PreLogAddView
      headerTitle="계획 수정"
      submitLabel="수정"
      initialPlan={data}
      allowUnchangedSubmit={hasNoAddress}
      isSubmitting={updatePlan.isPending}
      errorMessage={updatePlan.error?.message}
      onCancel={() => router.back()}
      onSubmit={handleSubmit}
    />
  );
}

"use client";

import { useRouter } from "next/navigation";

import PreLogMemoDetailView from "@/features/pre-log/components/PreLogMemoDetailView";
import { usePreLogPlanDetail } from "@/features/pre-log/hooks/usePreLogPlanDetail";
import { useUpdatePreLogPlan } from "@/features/pre-log/hooks/useUpdatePreLogPlan";

interface PreLogMemoDetailContainerProps {
  meetingId: number;
  planId: number;
}

export default function PreLogMemoDetailContainer({
  meetingId,
  planId,
}: PreLogMemoDetailContainerProps) {
  const router = useRouter();
  const { data, isPending, isError, error, refetch } = usePreLogPlanDetail(planId);
  const updatePlan = useUpdatePreLogPlan(planId);

  if (isPending) {
    return (
      <p className="pretendard-m-15 pt-[25px] text-center text-sub-gray-2">
        불러오는 중...
      </p>
    );
  }

  if (isError) {
    return (
      <div className="flex flex-col items-center gap-3 pt-[25px]">
        <p className="pretendard-m-15 text-sub-gray-2">{error.message}</p>
        <div className="flex gap-4">
          <button
            type="button"
            onClick={() => refetch()}
            className="pretendard-m-15 text-main-black underline"
          >
            다시 시도
          </button>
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

  if (data.type !== "MEMO") {
    return (
      <div className="flex flex-col items-center gap-3 pt-[25px]">
        <p className="pretendard-m-15 text-sub-gray-2">
          메모 계획이 아니에요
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
    <PreLogMemoDetailView
      memo={{ ...data, content: data.content ?? "" }}
      isSubmitting={updatePlan.isPending}
      errorMessage={updatePlan.error?.message}
      onSubmit={updatePlan.mutate}
      onCancelEdit={updatePlan.reset}
    />
  );
}

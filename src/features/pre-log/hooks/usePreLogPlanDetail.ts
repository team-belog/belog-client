import { useQuery } from "@tanstack/react-query";
import type { PreLogPlanDetailData } from "@/features/pre-log/types";
import { ApiError } from "@/lib/apiError";
import { preLogKeys } from "@/features/pre-log/hooks/preLogKeys";
import { getPreLogPlanDetail } from "@/features/pre-log/api/preLogApi";

export function usePreLogPlanDetail(planId: number, enabled = true) {
  return useQuery<PreLogPlanDetailData, ApiError>({
    queryKey: preLogKeys.planDetail(planId),
    queryFn: () => getPreLogPlanDetail(planId),
    enabled,
  });
}

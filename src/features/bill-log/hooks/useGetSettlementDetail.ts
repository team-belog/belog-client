import { useQuery } from "@tanstack/react-query";
import { getSettlementDetail } from "@/features/bill-log/api/billLogApi";
import { billLogKeys } from "./billLogKeys";

export function useGetSettlementDetail(settlementRequestId: number, enabled: boolean) {
    return useQuery({
        queryKey: billLogKeys.settlementDetail(settlementRequestId),
        queryFn: () => getSettlementDetail(settlementRequestId),
        enabled,
    });
}

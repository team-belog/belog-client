"use client";

import { useGetSettlementDetail } from "@/features/bill-log/hooks/useGetSettlementDetail";
import { type SettlementDetailTransaction } from "../types";

interface SettlementDetailSheetProps {
  isOpen: boolean;
  settlementRequestId: number;
  onClose: () => void;
}

function groupByDate(transactions: SettlementDetailTransaction[]) {
  const groups: { dateKey: string; items: SettlementDetailTransaction[] }[] = [];
  const dateMap = new Map<string, SettlementDetailTransaction[]>();

  for (const tx of transactions) {
    const d = new Date(tx.occurredAt);
    const dateKey = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    if (!dateMap.has(dateKey)) {
      const list: SettlementDetailTransaction[] = [];
      dateMap.set(dateKey, list);
      groups.push({ dateKey, items: list });
    }
    dateMap.get(dateKey)!.push(tx);
  }

  return groups;
}

function formatDateLabel(dateKey: string): string {
  const [year, month, day] = dateKey.split("-");
  return `${year}년 ${Number(month)}월 ${Number(day)}일`;
}

function formatTime(isoString: string): string {
  const d = new Date(isoString);
  return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
}

function ErrorState({ onRetry }: { onRetry: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center gap-4 h-[272px]">
      <p className="pretendard-m-16 text-sub-gray-2">결제 상세 내역을 불러오지 못했어요</p>
      <button
        onClick={onRetry}
        className="flex items-center gap-2 px-[17px] py-[12px] border border-sub-gray-3 rounded-[24px] bg-white pretendard-m-16 text-sub-gray-2"
      >
        <img src="/icons/bill-log/retry.svg" alt="" width={14} height={14} />
        다시 시도하기
      </button>
    </div>
  );
}

export default function SettlementDetailSheet({
  isOpen,
  settlementRequestId,
  onClose,
}: SettlementDetailSheetProps) {
  const { data, isLoading, isError, refetch } = useGetSettlementDetail(settlementRequestId, isOpen);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[300] flex items-end px-[16px] pb-[16px] bg-black/50"
      onClick={onClose}
    >
      <div
        className="w-full max-h-[560px] rounded-[12px] bg-white px-[16px] pb-[16px] pt-[16px] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <p className="pretendard-sb-18 text-main-black mb-[20px]">상세 내역</p>

        {isLoading ? (
          <div className="flex justify-center py-6 pretendard-m-16 text-sub-gray-2">불러오는 중...</div>
        ) : isError ? (
          <ErrorState onRetry={() => refetch()} />
        ) : (
          <div className="overflow-y-auto flex-1 min-h-0 flex flex-col gap-[24px]">
            {groupByDate(data?.transactions ?? []).map((group) => (
              <div key={group.dateKey} className="flex flex-col gap-[8px]">
                <p className="pretendard-sb-14 text-main-black">{formatDateLabel(group.dateKey)}</p>
                <div className="flex flex-col gap-[16px]">
                  {group.items.map((tx) => {
                    const isSame = tx.direction === "SAME_AS_REQUEST";
                    return (
                      <div key={tx.billId} className="flex items-center justify-between">
                        <div className="flex flex-col gap-[4px]">
                          <p className="pretendard-sb-16 text-sub-black whitespace-nowrap">
                            {tx.sender.nickname} → {tx.receiver.nickname}
                          </p>
                          <div className="flex items-center gap-[4px] pretendard-m-14 text-sub-gray-2">
                            <span>{tx.billTitle}</span>
                            <span>|</span>
                            <span>{formatTime(tx.occurredAt)}</span>
                          </div>
                        </div>
                        <div className="flex flex-col gap-[4px] items-end w-[79px]">
                          <p
                            className={`pretendard-sb-16 text-right whitespace-nowrap ${
                              isSame ? "text-[#FF3B3B]" : "text-[#2B72F4]"
                            }`}
                          >
                            {isSame ? "-" : "+"} {tx.amount.toLocaleString()}{data?.currency}
                          </p>
                          <p className="pretendard-m-14 text-sub-gray-2 text-right whitespace-nowrap">
                            {tx.cumulativeAmount.toLocaleString()}{data?.currency}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

"use client";

import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import ChevronIcon from "@/components/ui/ChevronIcon";
import Profile from "@/components/ui/Profile";
import { useCompleteSettlement } from "@/features/bill-log/hooks/useCompleteSettlement";
import { useSendReminder } from "@/features/bill-log/hooks/useSendReminder";
import { billLogKeys } from "@/features/bill-log/hooks/billLogKeys";
import { toApiError } from "@/lib/apiError";
import { type SettlementParticipant, type SettlementRequestAction, type SettlementRequestStatus } from "../types";
import SettlementDetailSheet from "./SettlementDetailSheet";

interface SettlementStatusItemProps {
  settlementRequestId: number;
  meetingId: number;
  sender: SettlementParticipant;
  receiver: SettlementParticipant;
  currency: string;
  amount: number;
  status: SettlementRequestStatus;
  action: SettlementRequestAction;
  onCopyAccount: () => void;
  onSendReminder: () => void;
  onSendReminderError: () => void;
}

const buttonStyleByAction: Record<SettlementRequestAction, { bg: string; text: string; label: string }> = {
  SEND_REMINDER: { bg: "bg-main-mint", text: "text-white", label: "돈 보내주세요" },
  MARK_COMPLETE: { bg: "bg-sub-black", text: "text-white", label: "돈 보냈어요" },
  NONE: { bg: "bg-[#E3E3E3]", text: "text-sub-white", label: "정산 완료" },
};

export default function SettlementStatusItem({
  settlementRequestId,
  meetingId,
  sender,
  receiver,
  currency,
  amount,
  status,
  action,
  onCopyAccount,
  onSendReminder,
  onSendReminderError,
}: SettlementStatusItemProps) {
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const queryClient = useQueryClient();
  const { mutate: complete, isPending: isCompleting } = useCompleteSettlement();
  const { mutate: remind, isPending: isReminding } = useSendReminder();

  const buttonLabel =
    action === "NONE" && status === "PENDING" ? "정산 중" : buttonStyleByAction[action].label;

  const handleClick = () => {
    if (action === "MARK_COMPLETE") {
      complete(settlementRequestId, {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: billLogKeys.settlement(meetingId) });
          queryClient.invalidateQueries({ queryKey: billLogKeys.summary(meetingId) });
        },
      });
    } else if (action === "SEND_REMINDER") {
      remind(settlementRequestId, {
        onSuccess: onSendReminder,
        onError: (err) => {
          if (toApiError(err).status === 429) onSendReminderError();
        },
      });
    }
  };

  return (
    <div className="flex w-full items-center justify-between py-4">
      <div className="flex min-w-0 flex-1 items-start gap-2">
        <div className="shrink-0">
          <Profile src={sender.profileImageUrl ?? undefined} width={18} height={18} />
        </div>
        <div className="flex min-w-0 flex-1 flex-col gap-[6px]">
          <div className="flex items-center gap-[6px]">
            <span className="pretendard-sb-16 truncate text-main-black">
              {sender.nickname}{sender.isMe ? "(나)" : ""} → {receiver.nickname}{receiver.isMe ? "(나)" : ""}
            </span>
            {action === "MARK_COMPLETE" && (
              <button
                className="shrink-0 rounded-[8px] bg-[#F1F4F9] px-[8px] py-[4px]"
                onClick={() => { navigator.clipboard.writeText(receiver.bankAccount!.accountNumber); onCopyAccount(); }}
              >
                <span className="pretendard-sb-12 text-sub-gray-1">계좌 복사</span>
              </button>
            )}
          </div>
          <button className="flex items-center gap-2" onClick={() => setIsDetailOpen(true)}>
            <span className="pretendard-sb-18 text-main-black">{amount.toLocaleString()} {currency}</span>
            <ChevronIcon direction="right" width={16} height={16} className={`transition-transform duration-200 w-3 text-sub-gray-2 ${isDetailOpen ? "rotate-90" : ""}`} />
          </button>
        </div>
      </div>
      <button
        onClick={handleClick}
        disabled={action === "NONE" || isCompleting || isReminding}
        className={`ml-3 flex shrink-0 items-center rounded-[18px] px-[14px] py-[6px] ${buttonStyleByAction[action].bg}`}
      >
        <span className={`pretendard-sb-15 ${buttonStyleByAction[action].text}`}>{buttonLabel}</span>
      </button>
      <SettlementDetailSheet
        isOpen={isDetailOpen}
        settlementRequestId={settlementRequestId}
        onClose={() => setIsDetailOpen(false)}
      />
    </div>
  );
}

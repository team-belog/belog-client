"use client";

import Toast from "@/components/ui/Toast";
import { useToast } from "@/hooks/useToast";

interface InviteLinkFieldProps {
  link: string;
}

export default function InviteLinkField({ link }: InviteLinkFieldProps) {
  const { toast, showToast, hideToast } = useToast();

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(link);
      showToast("초대링크가 복사되었습니다.");
    } catch {
      // 클립보드 접근 권한이 없는 환경에서는 무시
    }
  };

  return (
    <div className="mx-4 flex h-[64px] items-center justify-between gap-[10px] rounded-[12px] bg-[#F7F8F9] pl-[15px] pr-[15px]">
      <p className="pretendard-m-15 min-w-0 flex-1 truncate text-main-black">
        {link}
      </p>
      <button
        type="button"
        onClick={handleCopy}
        className="pretendard-m-15 shrink-0 rounded-[100px] border border-sub-gray-3 bg-sub-white px-[15px] py-[6px] text-sub-gray-2"
      >
        복사
      </button>

      <Toast
        message={toast.message}
        type={toast.type}
        visible={toast.visible}
        onHide={hideToast}
      />
    </div>
  );
}

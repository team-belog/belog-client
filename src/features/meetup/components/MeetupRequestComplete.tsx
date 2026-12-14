"use client";

import Image from "next/image";

import Button from "@/components/ui/Button";

interface MeetupRequestCompleteProps {
  onGoGroupHome: () => void;
  onSelectMyDates: () => void;
}

export default function MeetupRequestComplete({
  onGoGroupHome,
  onSelectMyDates,
}: MeetupRequestCompleteProps) {
  return (
    <main className="flex min-h-screen flex-col pb-[114px]">
      <div className="flex flex-1 items-center justify-center">
        <div className="flex w-[200px] flex-col gap-[15px]">
          <div className="flex flex-col items-center gap-[15px]">
            <Image src="/icons/bell-active.svg" alt="" width={60} height={60} />
            <p className="pretendard-sb-18 whitespace-nowrap text-center text-main-black">
              멤버들에게 알림을 보냈어요
            </p>
          </div>
          <p className="pretendard-m-15 text-center text-sub-gray-2">
            그룹 홈에서 응답 현황을
            <br />
            확인하고 확정할 수 있어요
          </p>
        </div>
      </div>

      <div className="fixed bottom-0 left-0 right-0 flex h-[114px] gap-3 bg-white px-4 py-[28px]">
        <Button
          bare
          variant="light"
          disabled={false}
          onClick={onGoGroupHome}
          className="w-[114px] shrink-0 border border-[#CDD3DE] bg-sub-white text-main-black"
        >
          그룹 홈
        </Button>
        <Button
          bare
          variant="primary"
          disabled={false}
          onClick={onSelectMyDates}
          className="flex-1"
        >
          내가 가능한 날짜 선택
        </Button>
      </div>
    </main>
  );
}

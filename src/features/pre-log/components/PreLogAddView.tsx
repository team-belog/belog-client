"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import BackHeader from "@/components/layout/BackHeader";
import Button from "@/components/ui/Button";
import InputField from "@/components/ui/InputField";
import TabBar from "@/components/ui/TabBar";
import PreLogTagSelector from "@/features/pre-log/components/PreLogTagSelector";
import PreLogPlaceSearch from "@/features/pre-log/components/PreLogPlaceSearch";
import type {
  CreatePreLogPlanRequest,
  PreLogCategory,
} from "@/features/pre-log/types";

interface PreLogAddViewProps {
  isSubmitting?: boolean;
  errorMessage?: string;
  onCancel?: () => void;
  onSubmit?: (body: CreatePreLogPlanRequest) => void;
}

const MODE_TABS = ["위치", "메모"];

export default function PreLogAddView({
  isSubmitting = false,
  errorMessage,
  onCancel,
  onSubmit,
}: PreLogAddViewProps) {
  const router = useRouter();
  const [modeIndex, setModeIndex] = useState(0);
  const [locationCategory, setLocationCategory] = useState<PreLogCategory>("RESTAURANT");
  const [selectedPlace, setSelectedPlace] = useState<kakao.maps.services.Place | null>(null);
  const [memoCategory, setMemoCategory] = useState<PreLogCategory>("RESTAURANT");
  const [memoTitle, setMemoTitle] = useState("");
  const [content, setContent] = useState("");

  const isLocationMode = modeIndex === 0;
  const category = isLocationMode ? locationCategory : memoCategory;
  const setCategory = isLocationMode ? setLocationCategory : setMemoCategory;
  const title = isLocationMode ? (selectedPlace?.place_name ?? "") : memoTitle;
  const isValid =
    title.trim() !== "" &&
    (isLocationMode ? !!selectedPlace?.place_url : content.trim() !== "");

  const handleCancel = () => {
    if (onCancel) {
      onCancel();
    } else {
      router.back();
    }
  };

  const handleSubmit = () => {
    if (isSubmitting || !isValid) return;

    let body: CreatePreLogPlanRequest;
    if (isLocationMode) {
      if (!selectedPlace) return;
      body = {
        type: "LOCATION",
        category,
        title: selectedPlace.place_name.trim(),
        url: selectedPlace.place_url,
      };
    } else {
      body = { type: "MEMO", category, title: memoTitle.trim(), content: content.trim() };
    }

    if (onSubmit) {
      onSubmit(body);
    } else {
      router.back();
    }
  };

  return (
    <main className="pb-[130px] pt-[60px]">
      <BackHeader title="계획 추가" onBack={handleCancel} />
      <div className="h-2 w-full bg-[#F1F4F9] opacity-50" />

      <TabBar tabs={MODE_TABS} activeIndex={modeIndex} onChange={setModeIndex} />

      <div className="mt-5 flex flex-col gap-[30px]">
        <PreLogTagSelector value={category} onChange={setCategory} />

        {isLocationMode && (
          <PreLogPlaceSearch
            value={selectedPlace}
            onChange={setSelectedPlace}
          />
        )}

        {!isLocationMode && (
          <>
            <InputField
              label="제목"
              placeholder="메모 제목"
              value={memoTitle}
              onChange={setMemoTitle}
            />
            <InputField
              label="내용"
              placeholder="메모를 입력해주세요"
              value={content}
              onChange={setContent}
            />
          </>
        )}

        {errorMessage && (
          <p className="pretendard-m-12 px-4 text-red-500">{errorMessage}</p>
        )}
      </div>

      <div className="fixed bottom-0 left-0 flex w-full items-center gap-3 bg-white px-4 py-[28px]">
        <Button
          variant="tertiary"
         
          bare
          onClick={handleCancel}
          className="w-[114px] shrink-0"
        >
          취소
        </Button>
        <Button variant="primary" disabled={!isValid || isSubmitting} bare onClick={handleSubmit} className="flex-1">
          추가
        </Button>
      </div>
    </main>
  );
}

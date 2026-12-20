"use client";

import { useId, useState } from "react";

import BackHeader from "@/components/layout/BackHeader";
import Button from "@/components/ui/Button";
import InputField from "@/components/ui/InputField";
import TabBar from "@/components/ui/TabBar";
import PreLogTagSelector from "@/features/pre-log/components/PreLogTagSelector";
import PreLogPlaceSearch from "@/features/pre-log/components/PreLogPlaceSearch";
import type {
  CreatePreLogPlanRequest,
  PlaceSuggestion,
  PreLogCategory,
  PreLogPlan,
} from "@/features/pre-log/types";

type InitialPlan = Pick<PreLogPlan, "type" | "category" | "title" | "url" | "content">;

interface PreLogAddViewProps {
  headerTitle?: string;
  submitLabel?: string;
  initialPlan?: InitialPlan;
  allowUnchangedSubmit?: boolean;
  isSubmitting?: boolean;
  errorMessage?: string;
  onCancel: () => void;
  onSubmit: (body: CreatePreLogPlanRequest) => void;
}

const MODE_TABS = ["위치", "메모"];
const LOCATION_TITLE_MAX_LENGTH = 100;

function toInitialPlace(plan?: InitialPlan): PlaceSuggestion | null {
  if (plan?.type !== "LOCATION") return null;

  let placeId = "";
  try {
    placeId = new URL(plan.url ?? "").searchParams.get("query_place_id") ?? "";
  } catch {
    placeId = "";
  }

  return { id: placeId, name: plan.title, description: plan.content ?? "" };
}

export default function PreLogAddView({
  headerTitle = "계획 추가",
  submitLabel = "추가",
  initialPlan,
  allowUnchangedSubmit = false,
  isSubmitting = false,
  errorMessage,
  onCancel,
  onSubmit,
}: PreLogAddViewProps) {
  const locationTitleId = useId();
  const [initialPlace] = useState(() => toInitialPlace(initialPlan));
  const [modeIndex, setModeIndex] = useState(initialPlan?.type === "MEMO" ? 1 : 0);
  const [locationCategory, setLocationCategory] = useState<PreLogCategory>(
    initialPlan?.category ?? "RESTAURANT",
  );
  const [selectedPlace, setSelectedPlace] = useState<PlaceSuggestion | null>(initialPlace);
  const [locationTitle, setLocationTitle] = useState(
    initialPlan?.type === "LOCATION" ? initialPlan.title : "",
  );
  const [memoCategory, setMemoCategory] = useState<PreLogCategory>(
    initialPlan?.category ?? "RESTAURANT",
  );
  const [memoTitle, setMemoTitle] = useState(
    initialPlan?.type === "MEMO" ? initialPlan.title : "",
  );
  const [content, setContent] = useState(
    initialPlan?.type === "MEMO" ? (initialPlan.content ?? "") : "",
  );

  const isLocationMode = modeIndex === 0;
  const category = isLocationMode ? locationCategory : memoCategory;
  const setCategory = isLocationMode ? setLocationCategory : setMemoCategory;
  const title = (isLocationMode ? locationTitle : memoTitle).trim();
  const memoContent = content.trim();
  const isValid =
    title !== "" &&
    (isLocationMode
      ? !!selectedPlace && title.length <= LOCATION_TITLE_MAX_LENGTH
      : memoContent !== "");
  const isOriginalPlace = !!initialPlace && selectedPlace === initialPlace;

  const isChanged =
    !initialPlan ||
    category !== initialPlan.category ||
    title !== initialPlan.title.trim() ||
    (isLocationMode
      ? !isOriginalPlace
      : memoContent !== (initialPlan.content ?? "").trim());
  const canSubmit = isValid && (isChanged || allowUnchangedSubmit) && !isSubmitting;

  const handleModeChange = (index: number) => {
    if (!initialPlan) setModeIndex(index);
  };

  const handleSubmit = () => {
    if (!canSubmit) return;

    let body: CreatePreLogPlanRequest;
    if (isLocationMode) {
      if (!selectedPlace) return;

      let url: string;
      if (isOriginalPlace && initialPlan?.url) {
        url = initialPlan.url;
      } else {
        const mapUrl = new URL("https://www.google.com/maps/search/");
        mapUrl.search = new URLSearchParams({
          api: "1",
          query: title,
          query_place_id: selectedPlace.id,
        }).toString();
        url = mapUrl.toString();
      }

      body = { type: "LOCATION", category, title, url };
    } else {
      body = { type: "MEMO", category, title, content: memoContent };
    }

    onSubmit(body);
  };

  return (
    <main className="pb-[130px] pt-[60px]">
      <BackHeader title={headerTitle} onBack={onCancel} />
      <div className="h-2 w-full bg-[#F1F4F9] opacity-50" />

      <TabBar tabs={MODE_TABS} activeIndex={modeIndex} onChange={handleModeChange} />

      <div className="mt-5 flex flex-col gap-[30px]">
        <PreLogTagSelector value={category} onChange={setCategory} />

        {isLocationMode && (
          <>
            <PreLogPlaceSearch value={selectedPlace} onChange={setSelectedPlace} />
            <div className="mx-4 flex flex-col gap-[10px]">
              <label htmlFor={locationTitleId} className="pretendard-sb-16 text-main-black">
                목록에 표시할 이름
              </label>
              <input
                id={locationTitleId}
                type="text"
                value={locationTitle}
                onChange={(event) => setLocationTitle(event.target.value)}
                autoComplete="off"
                placeholder="이름을 입력해 주세요"
                maxLength={LOCATION_TITLE_MAX_LENGTH}
                required
                className="pretendard-m-15 h-[50px] w-full rounded-[12px] bg-[#F7F8F9] px-[15px] text-main-black placeholder:text-sub-gray-2 outline-none focus:ring-1 focus:ring-main-mint"
              />
            </div>
          </>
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
          onClick={onCancel}
          className="w-[114px] shrink-0 !border-[#CDD3DE] !bg-sub-white !font-medium"
        >
          취소
        </Button>
        <Button variant="primary" disabled={!canSubmit} bare onClick={handleSubmit} className="flex-1">
          {submitLabel}
        </Button>
      </div>
    </main>
  );
}

"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import BackHeader from "@/components/layout/BackHeader";
import Button from "@/components/ui/Button";
import InputField from "@/components/ui/InputField";
import TabBar from "@/components/ui/TabBar";
import PreLogTagSelector from "@/features/pre-log/components/PreLogTagSelector";
import type {
  CreatePreLogPlanRequest,
  PreLogCategory,
  PreLogPlan,
} from "@/features/pre-log/types";
import { isHttpUrl } from "@/features/pre-log/utils/mapUrl";

interface PreLogAddViewProps {
  headerTitle?: string;
  submitLabel?: string;
  initialPlan?: Pick<
    PreLogPlan,
    "type" | "category" | "title" | "url" | "content"
  >;
  allowUnchangedSubmit?: boolean;
  isSubmitting?: boolean;
  errorMessage?: string;
  onCancel?: () => void;
  onSubmit?: (body: CreatePreLogPlanRequest) => void;
}

const MODE_TABS = ["위치", "메모"];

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
  const router = useRouter();
  const [modeIndex, setModeIndex] = useState(
    initialPlan?.type === "MEMO" ? 1 : 0,
  );
  const [locationCategory, setLocationCategory] = useState<PreLogCategory>(
    initialPlan?.category ?? "RESTAURANT",
  );
  const [locationTitle, setLocationTitle] = useState(initialPlan?.title ?? "");
  const [url, setUrl] = useState(initialPlan?.url ?? "");
  const [memoCategory, setMemoCategory] = useState<PreLogCategory>(
    initialPlan?.category ?? "RESTAURANT",
  );
  const [memoTitle, setMemoTitle] = useState(initialPlan?.title ?? "");
  const [content, setContent] = useState(
    initialPlan?.type === "MEMO" ? (initialPlan.content ?? "") : "",
  );

  const isLinkMode = modeIndex === 0;
  const category = isLinkMode ? locationCategory : memoCategory;
  const setCategory = isLinkMode ? setLocationCategory : setMemoCategory;
  const title = isLinkMode ? locationTitle : memoTitle;
  const setTitle = isLinkMode ? setLocationTitle : setMemoTitle;
  const isUrlInvalid = url.trim() !== "" && !isHttpUrl(url);
  const isValid =
    title.trim() !== "" &&
    (isLinkMode ? url.trim() !== "" && !isUrlInvalid : content.trim() !== "");

  const isChanged =
    !initialPlan ||
    category !== initialPlan.category ||
    title.trim() !== initialPlan.title.trim() ||
    (isLinkMode
      ? url.trim() !== (initialPlan.url ?? "").trim()
      : content.trim() !== (initialPlan.content ?? "").trim());
  const canSubmit =
    isValid && (isChanged || allowUnchangedSubmit) && !isSubmitting;

  const handleModeChange = (index: number) => {
    if (!initialPlan) setModeIndex(index);
  };

  const handleCancel = () => {
    if (onCancel) {
      onCancel();
    } else {
      router.back();
    }
  };

  const handleSubmit = () => {
    if (!canSubmit) return;

    const body: CreatePreLogPlanRequest = isLinkMode
      ? { type: "LOCATION", category, title: title.trim(), url: url.trim() }
      : {
          type: "MEMO",
          category,
          title: title.trim(),
          content: content.trim(),
        };

    if (onSubmit) {
      onSubmit(body);
    } else {
      router.back();
    }
  };

  return (
    <main className="pb-[130px] pt-[60px]">
      <BackHeader title={headerTitle} onBack={handleCancel} />
      <div className="h-2 w-full bg-[#F1F4F9] opacity-50" />

      <TabBar
        tabs={MODE_TABS}
        activeIndex={modeIndex}
        onChange={handleModeChange}
      />

      <div className="mt-5 flex flex-col gap-[30px]">
        <PreLogTagSelector value={category} onChange={setCategory} />

        <InputField
          label="제목"
          placeholder={isLinkMode ? "장소 이름" : "메모 제목"}
          value={title}
          onChange={setTitle}
        />

        {isLinkMode ? (
          <InputField
            label="URL"
            description="지도 내 위치 표시는 카카오맵과 구글지도 링크만 지원해요."
            placeholder="https://..."
            value={url}
            onChange={setUrl}
            errorMessage={
              isUrlInvalid
                ? "http(s):// 링크만 입력할 수 있어요. 앞에 있는 문자를 삭제해 주세요."
                : undefined
            }
          />
        ) : (
          <InputField
            label="내용"
            placeholder="메모를 입력해주세요"
            value={content}
            onChange={setContent}
          />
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
          className="w-[114px] shrink-0 !border-[#CDD3DE] !bg-sub-white !font-medium"
        >
          취소
        </Button>
        <Button
          variant="primary"
          disabled={!canSubmit}
          bare
          onClick={handleSubmit}
          className="flex-1"
        >
          {submitLabel}
        </Button>
      </div>
    </main>
  );
}

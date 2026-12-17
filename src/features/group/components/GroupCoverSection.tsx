"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";

import ImageCropModal from "@/components/ui/ImageCropModal";
import ImageUploadIcon from "@/components/ui/ImageUploadIcon";
import Toast from "@/components/ui/Toast";
import { useToast } from "@/hooks/useToast";
import {
  GROUP_COVER_ASPECT,
  GROUP_COVER_OUTPUT,
} from "@/features/group/constants/coverImage";

interface GroupCoverSectionProps {
  groupId: number;
  name: string;
  inviteCode: string;
  coverImageUrl?: string;
  canEditCoverImage: boolean;
  isUpdatingCoverImage?: boolean;
  onChangeCoverImage?: (file: File) => void;
}

export default function GroupCoverSection({
  groupId,
  name,
  inviteCode,
  coverImageUrl,
  canEditCoverImage,
  isUpdatingCoverImage = false,
  onChangeCoverImage,
}: GroupCoverSectionProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [originalUrl, setOriginalUrl] = useState<string | null>(null);
  const { toast, showToast, hideToast } = useToast();

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(inviteCode);
      showToast("초대코드가 복사되었습니다.");
    } catch {}
  };

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    setOriginalUrl(URL.createObjectURL(file));
  };

  const closeCropModal = () => {
    if (originalUrl) URL.revokeObjectURL(originalUrl);
    setOriginalUrl(null);
  };

  const handleCropComplete = (file: File) => {
    onChangeCoverImage?.(file);
    closeCropModal();
  };

  return (
    <div className="relative h-[203px] w-full overflow-hidden bg-main-cool-gray">
      {coverImageUrl && (
        <Image src={coverImageUrl} alt="" fill className="object-cover" />
      )}
      <div className="absolute inset-0 bg-black/30" />

      <div
        className={`absolute left-4 top-[17px] flex min-w-0 flex-col gap-2 ${
          canEditCoverImage ? "right-[118px]" : "right-4"
        }`}
      >
        <p title={name} className="pretendard-sb-20 truncate text-main-white">
          {name}
        </p>
        <p className="pretendard-m-12 text-main-white">
          그룹의 약속을 확인해 보세요
        </p>
      </div>

      {canEditCoverImage && (
        <>
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            disabled={isUpdatingCoverImage}
            className="absolute right-4 top-[17px] flex items-center gap-[5px]"
          >
            <span className="pretendard-m-12 text-sub-gray-3">
              {isUpdatingCoverImage ? "변경 중..." : "이미지 변경"}
            </span>
            <ImageUploadIcon
              width={25}
              height={25}
              className="text-sub-gray-3"
            />
          </button>
          <input
            ref={inputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handleFile}
            className="hidden"
          />
          {originalUrl && (
            <ImageCropModal
              imageSrc={originalUrl}
              onClose={closeCropModal}
              onComplete={handleCropComplete}
              title="커버 이미지"
              aspect={GROUP_COVER_ASPECT}
              cropShape="rect"
              output={GROUP_COVER_OUTPUT}
            />
          )}
        </>
      )}

      <Link
        href={`/group/${groupId}/members`}
        className="absolute bottom-[17px] left-4 flex items-center gap-[5px]"
      >
        <Image
          src="/icons/group/people-fill.svg"
          alt=""
          width={25}
          height={25}
        />
        <span className="pretendard-m-12 text-main-cool-gray">전체 멤버</span>
      </Link>

      <div className="absolute bottom-[15px] right-4 flex items-center gap-5">
        <p className="pretendard-m-12 text-sub-gray-3">
          초대코드 · {inviteCode}
        </p>
        <button
          type="button"
          onClick={handleCopy}
          className="pretendard-m-12 flex h-[29px] items-center justify-center rounded-[100px] border border-sub-gray-3 bg-sub-white px-[15px] text-sub-gray-2"
        >
          복사
        </button>
      </div>

      <Toast
        message={toast.message}
        type={toast.type}
        visible={toast.visible}
        onHide={hideToast}
      />
    </div>
  );
}

"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";

import BackHeader from "@/components/layout/BackHeader";
import Divider from "@/components/layout/Divider";
import Button from "@/components/ui/Button";
import Modal from "@/components/ui/Modal";
import { useDeletePhoto } from "@/features/post-log/hooks/useDeletePhoto";
import { useGetPostLogPhoto } from "@/features/post-log/hooks/useGetPostLogPhoto";
import PostLogLikeButton from "@/features/post-log/components/PostLogLikeButton";
import { useLikePhoto } from "@/features/post-log/hooks/useLikePhoto";
import { useUnlikePhoto } from "@/features/post-log/hooks/useUnLikePhoto";

export default function PostLogPhotoPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();

  const photoId = Number(id);

  const { data: photo, isLoading, isError } = useGetPostLogPhoto(photoId);

  const [likedByMe, setLikedByMe] = useState(false);
  const [likeCount, setLikeCount] = useState(0);

  useEffect(() => {
    if (!photo) return;
    setLikedByMe(photo.likedByMe);
    setLikeCount(photo.likeCount);
  }, [photo]);

  const photoUrl = photo?.photoUrl;

  const [isModalOpen, setIsModalOpen] = useState(false);
  const { mutate: deletePhoto, isPending: isDeleting } = useDeletePhoto();
  const { mutate: like } = useLikePhoto(photo?.meetingId);
  const { mutate: unlike } = useUnlikePhoto(photo?.meetingId);

  const handleLike = () => {
    if (likedByMe) {
      unlike(photoId, {
        onSuccess: (data) => { setLikedByMe(data.likedByMe); setLikeCount(data.likeCount); },
      });
    } else {
      like(photoId, {
        onSuccess: (data) => { setLikedByMe(data.likedByMe); setLikeCount(data.likeCount); },
      });
    }
  };

  const handleSave = async () => {
    if (!photoUrl) return;
    try {
      const response = await fetch(`/api/image-proxy?url=${encodeURIComponent(photoUrl)}`);
      if (!response.ok) return;
      const blob = await response.blob();
      const ext = blob.type.includes("png") ? "png" : blob.type.includes("webp") ? "webp" : "jpg";
      const fileName = `photo.${ext}`;
      const file = new File([blob], fileName, { type: blob.type });

      const isMobile = /iphone|ipad|ipod|android/i.test(navigator.userAgent);
      if (isMobile && navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file] });
        return;
      }

      const objectUrl = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = objectUrl;
      a.download = fileName;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(objectUrl);
    } catch {
      // 사용자가 공유 취소하거나 오류 발생 시 무시
    }
  };

  const handleConfirmDelete = () => {
    deletePhoto(photoId, {
      onSuccess: () => {
        setIsModalOpen(false);
        router.back();
      },
    });
  };

  if (isLoading) return <div className="flex min-h-screen items-center justify-center">로딩 중...</div>;

  if (isError) return (
    <main className="flex h-dvh flex-col pt-[calc(60px+env(safe-area-inset-top))]">
      <BackHeader title="Post-log" />
      <Divider />
      <div className="flex flex-1 items-center justify-center">
          사진을 불러올 수 없어요
      </div>
    </main>
  );

  return (
    <main className="flex h-dvh flex-col pt-[calc(60px+env(safe-area-inset-top))]">
      <BackHeader title="Post-log" />
      <Divider />
      <div className="flex flex-1 min-h-0 overflow-hidden">
        {photoUrl && (
          <div className="grid grid-cols-1 grid-rows-1 h-full w-full">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={photoUrl} alt="사진" className="col-start-1 row-start-1 h-full w-full object-contain" />
            <div className="col-start-1 row-start-1 flex items-end justify-end pb-[18px] pr-[16px] pointer-events-none">
              <div className="pointer-events-auto">
                <PostLogLikeButton likeCount={likeCount} likedByMe={likedByMe} onLike={handleLike} />
              </div>
            </div>
          </div>
        )}
      </div>
      <div className="flex gap-[8px] px-4 pb-4" style={{ paddingBottom: "max(16px, env(safe-area-inset-bottom))" }}>
        <Button bare variant="light"
          disabled={isDeleting}
          onClick={() => setIsModalOpen(true)}
          className="w-[114px] shrink-0 border border-[#CDD3DE] bg-sub-white text-main-black disabled:bg-sub-gray-3 disabled:text-main-white">
          삭제
        </Button>
        <Button bare variant="primary"
          disabled={!photoUrl}
          onClick={handleSave}
          className="flex-1">
          갤러리에 저장
        </Button>
      </div>
      <Modal
        isOpen={isModalOpen}
        message="사진을 삭제하시겠습니까?"
        confirmLabel="삭제"
        confirmVariant="primary"
        onConfirm={handleConfirmDelete}
        onCancel={() => setIsModalOpen(false)}
      />
    </main>
  );
}

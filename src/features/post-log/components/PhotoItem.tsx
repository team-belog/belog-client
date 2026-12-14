"use client";

import Image from "next/image";

interface PhotoItemProps {
  src?: string;
  likeCount?: number;
  likedByMe?: boolean;
  onLike?: () => void;
  onClick?: () => void;
}

export default function PhotoItem({ src, likeCount = 0, likedByMe = false, onLike, onClick }: PhotoItemProps) {
  const isLiked = likedByMe;

  return (
    <div className="relative size-[80px] shrink-0" onClick={onClick}>
      <div className="relative size-[80px] overflow-hidden rounded-[10px] bg-sub-gray-3">
        {src && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={src} alt="사진" className="absolute inset-0 h-full w-full object-cover rounded-[10px]" />
        )}
        <div className="absolute inset-x-0 top-0 h-[40px] rounded-t-[10px] bg-gradient-to-b from-black/100 to-transparent" />
      </div>
      <button
        onClick={(e) => { e.stopPropagation(); onLike?.(); }}
        className="absolute left-[6px] top-[6px] flex items-end gap-px"
      >
        <Image
          src={isLiked ? "/icons/like-filled.svg" : "/icons/post-log/like-empty.svg"}
          alt="좋아요"
          width={14}
          height={14}
        />
        {isLiked && (
          <span className="pretendard-sb-10 leading-none text-main-mint">{likeCount}</span>
        )}
      </button>
    </div>
  );
}

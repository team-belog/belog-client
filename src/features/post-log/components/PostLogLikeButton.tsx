interface PostLogLikeButtonProps {
  likeCount: number;
  likedByMe: boolean;
  onLike?: () => void;
}

function HeartIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path
        d="M5 2.66667C2.975 2.66667 1.33333 4.30833 1.33333 6.33333C1.33333 10 5.66667 13.3333 8 14.1087C10.3333 13.3333 14.6667 10 14.6667 6.33333C14.6667 4.30833 13.025 2.66667 11 2.66667C9.76 2.66667 8.66333 3.28233 8 4.22467C7.66183 3.74313 7.21265 3.35014 6.69045 3.07894C6.16826 2.80775 5.58842 2.66633 5 2.66667Z"
        fill="currentColor"
        stroke="currentColor"
        strokeWidth="2.28571"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function PostLogLikeButton({ likeCount, likedByMe, onLike }: PostLogLikeButtonProps) {
  return (
    <button
      type="button"
      onClick={onLike}
      className={`flex h-[33px] w-[54px] items-center justify-center gap-[4px] rounded-[100px] border ${
        likedByMe
          ? "border-[#49D4B6] bg-[#49D4B6] text-white"
          : "border-[#DFE1E5] bg-[#DFE1E5] text-[#A6A6A6]"
      }`}
    >
      <HeartIcon />
      <span className="pretendard-sb-11 whitespace-nowrap">{likeCount}</span>
    </button>
  );
}

"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";

import { usePreLogPlanDetail } from "@/features/pre-log/hooks/usePreLogPlanDetail";

interface PreLogPlaceMenuProps {
  planId: number;
  canDelete: boolean;
  onOpen?: () => void;
  onDelete?: () => void;
  onEdit?: () => void;
}

export default function PreLogPlaceMenu({
  planId,
  canDelete,
  onOpen,
  onDelete,
  onEdit,
}: PreLogPlaceMenuProps) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const { data: detail, isError } = usePreLogPlanDetail(
    planId,
    isMenuOpen && canDelete,
  );
  const canEdit = canDelete && (detail?.canEdit ?? isError);

  useEffect(() => {
    if (isMenuOpen) menuRef.current?.scrollIntoView({ block: "nearest" });
  }, [isMenuOpen, canEdit]);

  useEffect(() => {
    if (!isMenuOpen) return;

    const handlePointerDown = (event: PointerEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) {
        setIsMenuOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsMenuOpen(false);
    };

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isMenuOpen]);

  const menuItems = [
    {
      label: "바로가기",
      icon: "/icons/pre-log/menu-arrow.svg",
      width: 14,
      height: 14,
      onSelect: onOpen,
      isVisible: true,
    },
    {
      label: "삭제하기",
      icon: "/icons/pre-log/menu-trash.svg",
      width: 11.09,
      height: 12.374,
      onSelect: onDelete,
      isVisible: canDelete,
    },
    {
      label: "수정하기",
      icon: "/icons/pre-log/menu-edit.svg",
      width: 11.667,
      height: 11.667,
      onSelect: onEdit,
      isVisible: canEdit,
    },
  ].filter((item) => item.isVisible);

  return (
    <div ref={containerRef} className="relative size-4">
      <button
        type="button"
        onClick={() => setIsMenuOpen((prev) => !prev)}
        aria-label="계획 메뉴"
        aria-expanded={isMenuOpen}
        className="absolute -inset-2 flex items-center justify-center"
      >
        <Image src="/icons/pre-log/more.svg" alt="" width={16} height={16} />
      </button>

      {isMenuOpen && (
        <div
          ref={menuRef}
          className="absolute right-1 top-full z-30 flex w-[111px] flex-col rounded-[10px] border border-[#F1F4F9] bg-sub-white py-2"
        >
          {menuItems.map(({ label, icon, width, height, onSelect }) => (
            <button
              key={label}
              type="button"
              onClick={() => {
                setIsMenuOpen(false);
                onSelect?.();
              }}
              className="flex h-[35px] items-center justify-between px-[18px]"
            >
              <span className="pretendard-m-12 text-black">{label}</span>
              <span className="flex size-4 items-center justify-center">
                <Image
                  src={icon}
                  alt=""
                  width={width}
                  height={height}
                  style={{ width, height }}
                />
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

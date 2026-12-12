"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import BackHeader from "@/components/layout/BackHeader";
import Button from "@/components/ui/Button";
import TabBar from "@/components/ui/TabBar";
import TrashIcon from "@/components/ui/TrashIcon";
import GroupCoverSection from "@/features/group/components/GroupCoverSection";
import GroupDeleteModal from "@/features/group/components/GroupDeleteModal";
import GroupMeetupCard from "@/features/group/components/GroupMeetupCard";
import GroupMeetupEmptyState from "@/features/group/components/GroupMeetupEmptyState";
import GroupPastMeetupEmptyState from "@/features/group/components/GroupPastMeetupEmptyState";
import GroupPastMeetupItem from "@/features/group/components/GroupPastMeetupItem";
import type { GroupDetailData, PastMeetingDto } from "@/features/group/types";

const TABS = ["조율 중인 만남", "진행 중인 만남"];

interface GroupHomeViewProps {
  group: GroupDetailData;
  pastMeetings?: PastMeetingDto[];
  hasMorePastMeetings: boolean;
  onLoadMorePastMeetings: () => void;
  isUpdatingCoverImage: boolean;
  coverImageErrorMessage?: string;
  onChangeCoverImage: (file: File) => void;
  isDeletingGroup: boolean;
  deleteGroupErrorMessage?: string;
  onDeleteGroup: () => void;
  onCancelDeleteGroup: () => void;
}

export default function GroupHomeView({
  group,
  pastMeetings,
  hasMorePastMeetings,
  onLoadMorePastMeetings,
  isUpdatingCoverImage,
  coverImageErrorMessage,
  onChangeCoverImage,
  isDeletingGroup,
  deleteGroupErrorMessage,
  onDeleteGroup,
  onCancelDeleteGroup,
}: GroupHomeViewProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState(() =>
    group.schedulingMeetings.length === 0 && group.activeMeetings.length > 0
      ? 1
      : 0,
  );
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const sentinelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = sentinelRef.current;
    if (!el || !hasMorePastMeetings) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) onLoadMorePastMeetings();
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, [hasMorePastMeetings, onLoadMorePastMeetings]);

  const handleCancelDelete = () => {
    setIsDeleteModalOpen(false);
    onCancelDeleteGroup();
  };

  return (
    <main className="pb-[114px] pt-[60px]">
      <BackHeader
        title="그룹 홈"
        right={
          group.canDeleteGroup && (
            <button
              type="button"
              onClick={() => setIsDeleteModalOpen(true)}
              aria-label="그룹 삭제"
            >
              <TrashIcon variant="header" className="text-main-black" />
            </button>
          )
        }
      />

      <GroupCoverSection
        groupId={group.groupId}
        name={group.name}
        inviteCode={group.inviteCode}
        coverImageUrl={group.coverImageUrl ?? undefined}
        canEditCoverImage={group.canEditCoverImage}
        isUpdatingCoverImage={isUpdatingCoverImage}
        onChangeCoverImage={onChangeCoverImage}
      />
      {coverImageErrorMessage && (
        <p className="pretendard-m-12 px-4 pt-2 text-red-500">
          {coverImageErrorMessage}
        </p>
      )}

      <TabBar tabs={TABS} activeIndex={activeTab} onChange={setActiveTab} />

      <div className="py-5">
        {activeTab === 0 ? (
          group.schedulingMeetings.length > 0 ? (
            <div className="flex flex-col gap-[15px]">
              {group.schedulingMeetings.map((meeting) => (
                <GroupMeetupCard
                  key={meeting.meetingId}
                  meeting={meeting}
                  actionLabel={
                    meeting.isMeetingOwner ? "일정 확정하기" : "일정 현황 보기"
                  }
                  onAction={() => {
                    const { meetingId, isMeetingOwner, hasResponded } = meeting;
                    // 만남장: 일정 확정 / 멤버: 응답 전이면 날짜 응답, 응답 후면 조율 현황
                    if (isMeetingOwner) {
                      router.push(`/meetup/${meetingId}/status?role=host`);
                    } else if (hasResponded) {
                      router.push(`/meetup/${meetingId}/status`);
                    } else {
                      router.push(`/meetup/${meetingId}/respond`);
                    }
                  }}
                />
              ))}
            </div>
          ) : (
            <GroupMeetupEmptyState
              message="아직 조율 중인 만남이 없어요"
              actionLabel="일정 확정하기"
            />
          )
        ) : group.activeMeetings.length > 0 ? (
          <div className="flex flex-col gap-[15px]">
            {group.activeMeetings.map((meeting) => (
              <GroupMeetupCard
                key={meeting.meetingId}
                meeting={meeting}
                actionLabel="만남 상세"
                onAction={() =>
                  router.push(
                    `/meetup/${meeting.meetingId}?groupId=${group.groupId}`,
                  )
                }
              />
            ))}
          </div>
        ) : (
          <GroupMeetupEmptyState
            message="아직 진행 중인 만남이 없어요"
            actionLabel="만남 상세 보기"
          />
        )}
      </div>

      <div className="h-2 w-full bg-[#F1F4F9] opacity-50" />

      <div className="flex flex-col gap-[15px] px-4 py-5">
        <p className="pretendard-sb-16 text-main-black">우리의 지난 만남</p>
        {pastMeetings &&
          (pastMeetings.length === 0 ? (
            <GroupPastMeetupEmptyState />
          ) : (
            <div className="flex flex-col gap-[15px]">
              {pastMeetings.map((meeting) => (
                <GroupPastMeetupItem
                  key={meeting.meetingId}
                  meeting={meeting}
                  onClick={() =>
                    router.push(`/meetup/${meeting.meetingId}?groupId=${group.groupId}`)
                  }
                />
              ))}
              <div ref={sentinelRef} />
            </div>
          ))}
      </div>

      <div className="fixed bottom-0 left-0 right-0 bg-white">
        <Button
          variant="primary"
          onClick={() => router.push(`/meetup/new?groupId=${group.groupId}`)}
          disabled={false}
        >
          새 만남 시작하기
        </Button>
      </div>

      {isDeleteModalOpen && (
        <GroupDeleteModal
          groupName={group.name}
          isDeleting={isDeletingGroup}
          errorMessage={deleteGroupErrorMessage}
          onCancel={handleCancelDelete}
          onConfirm={onDeleteGroup}
        />
      )}
    </main>
  );
}

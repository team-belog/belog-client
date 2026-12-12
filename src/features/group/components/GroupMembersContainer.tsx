"use client";

import BackHeader from "@/components/layout/BackHeader";
import Profile from "@/components/ui/Profile";
import type { GroupMemberDto } from "@/features/group/types";

export default function GroupMembersContainer({
  groupId,
}: {
  groupId: number;
}) {
  // TODO: 변경된 멤버 목록 API 연동 (groupId 사용)
  void groupId;
  const members: GroupMemberDto[] = [];

  return (
    <main className="pb-[40px] pt-[60px]">
      <BackHeader title="전체 멤버" />

      <div className="mx-4 mt-[27px] flex items-center justify-between">
        <p className="pretendard-sb-16 text-main-black">멤버 목록</p>
        <p className="pretendard-sb-16 text-main-mint">{members.length} 명</p>
      </div>

      <ul className="mt-[19px] px-[6px]">
        {members.map((member) => (
          <li
            key={member.groupMemberId}
            className="flex items-center gap-[10px] p-[10px]"
          >
            <Profile
              src={member.profileImageUrl ?? undefined}
              width={55}
              height={55}
            />
            <p className="pretendard-m-15 truncate text-main-black">
              {member.nickname}
            </p>
          </li>
        ))}
      </ul>
    </main>
  );
}

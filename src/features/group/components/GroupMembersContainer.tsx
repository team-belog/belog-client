"use client";

import BackHeader from "@/components/layout/BackHeader";
import Profile from "@/components/ui/Profile";
import { useGroupDetail } from "@/features/group/hooks/useGroupDetail";

export default function GroupMembersContainer({
  groupId,
}: {
  groupId: number;
}) {
  const { data, isPending, isError, error, refetch } = useGroupDetail(groupId);

  return (
    <main className="pb-[40px] pt-[60px]">
      <BackHeader title="전체 멤버" />

      {isPending ? (
        <p className="pretendard-m-15 pt-[25px] text-center text-sub-gray-2">
          불러오는 중...
        </p>
      ) : isError ? (
        <div className="flex flex-col items-center gap-3 pt-[25px]">
          <p className="pretendard-m-15 text-sub-gray-2">{error.message}</p>
          <button
            type="button"
            onClick={() => refetch()}
            className="pretendard-m-15 text-main-black underline"
          >
            다시 시도
          </button>
        </div>
      ) : (
        <>
          <div className="mx-4 mt-[27px] flex items-center justify-between">
            <p className="pretendard-sb-16 text-main-black">멤버 목록</p>
            <p className="pretendard-sb-16 text-main-mint">
              {data.memberCount} 명
            </p>
          </div>

          <ul className="mt-[19px] px-[6px]">
            {data.members.map((member) => (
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
        </>
      )}
    </main>
  );
}

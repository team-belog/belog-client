export type GroupListParams = {
  cursor?: string;
  size?: number;
};

export type GroupListData = {
  items: GroupListItemDto[];
  nextCursor: string | null;
  hasNext: boolean;
};

export type GroupListItemDto = {
  groupId: number;
  name: string;
  coverImageUrl: string | null;
  memberCount: number;
  previewMembers: GroupPreviewMemberDto[];
  pinned: boolean;
  canDeleteGroup: boolean;
};

export type GroupPreviewMemberDto = {
  groupMemberId: number;
  nickname: string;
  profileImageUrl: string | null;
};

export type CreateGroupRequest = {
  name: string;
  coverImageObjectKey?: string;
};

export type CreateGroupData = {
  groupId: number;
  name: string;
  currentMemberCount: number;
  inviteCode: string;
  inviteLink: string;
};

export type CoverImageContentType = "image/jpeg" | "image/png" | "image/webp";

export type UpdateGroupCoverImageRequest = {
  coverImageObjectKey: string;
};

export type CoverImageUploadUrlRequest = {
  contentType: CoverImageContentType;
  fileSize: number;
};

export type CoverImageUploadUrlData = {
  objectKey: string;
  uploadUrl: string;
  method: "PUT";
  requiredHeaders: Record<string, string>;
  expiresAt: string;
};

export type CreateGroupInput = {
  name: string;
  coverImage: File | null;
};

export type GroupDetailData = {
  groupId: number;
  name: string;
  coverImageUrl: string | null;
  inviteCode: string;
  memberCount: number;
  members: GroupDetailMemberDto[];
  canEditCoverImage: boolean;
  canDeleteGroup: boolean;
  schedulingMeetings: SchedulingMeetingDto[];
  activeMeetings: GroupMeetingDto[];
};

export type GroupDetailMemberDto = {
  groupMemberId: number;
  nickname: string;
  profileImageUrl: string | null;
  role: "OWNER" | "MEMBER";
  isMe: boolean;
};

export type GroupMeetingDto = {
  meetingId: number;
  name: string;
  participants: MeetingParticipantDto[];
  participantCount: number;
  isMeetingOwner: boolean;
};

export type SchedulingMeetingDto = GroupMeetingDto & {
  // 로그인 유저가 후보 일정에 응답했는지
  hasResponded: boolean;
};

export type MeetingParticipantDto = {
  nickname: string;
  isMeetingOwner: boolean;
};

export type GroupMembersParams = {
  query?: string;
};

export type GroupMembersData = {
  items: GroupMemberDto[];
};

export type GroupMemberDto = {
  groupMemberId: number;
  nickname: string;
  profileImageUrl: string | null;
  role: "OWNER" | "MEMBER";
};

export type PastMeetingsParams = {
  cursor?: number;
  size?: number;
};

export type PastMeetingsData = {
  items: PastMeetingDto[];
  nextCursor: number | null;
  hasNext: boolean;
};

export type PastMeetingDto = {
  meetingId: number;
  name: string;
  startDate: string;
  endDate: string;
};

export type JoinGroupRequest = {
  inviteCode: string;
};

export type JoinGroupData = {
  groupId: number;
  name: string;
  currentMemberCount: number;
};

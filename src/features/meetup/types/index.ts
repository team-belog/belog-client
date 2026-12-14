export type MeetupStartOption = "coordinate" | "fixedDate";

export type MeetupSummaryInfo = {
  title: string;
  groupName: string;
  dDay: number | null;
  startDate: string;
  endDate: string;
  location: string;
};

export type MeetupDetail = MeetupSummaryInfo & {
  id: number;
  preLogStatus: string;
  billLogStatus: string;
  postLogStatus: string;
};

export type MeetingScheduleType = "FIXED" | "POLL";

export type MeetingStatus = "SCHEDULING" | "CONFIRMED";

export type LogStatus = "NOT_STARTED" | "IN_PROGRESS" | "COMPLETED";

export type MeetingDetailData = {
  meetingId: number;
  groupId: number;
  groupName: string;
  meetingName: string;
  scheduleType: MeetingScheduleType;
  meetingStatus: MeetingStatus;
  startDate: string | null;
  endDate: string | null;
  location: string | null;
  isEnded: boolean;
  canEditMeeting: boolean;
  canEndMeeting: boolean;
  logStatuses: {
    preLog: LogStatus;
    billLog: LogStatus;
    postLog: LogStatus;
  };
};

export type MeetingDateRange = {
  startDate: string;
  endDate: string;
};

export type CandidateDateRange = MeetingDateRange & {
  id: number;
};

export type DatePollData = {
  meetingId: number;
  status: MeetingStatus;
  candidateDateRanges: CandidateDateRange[];
};

export type DatePollMember = {
  groupMemberId: number;
  nickname: string;
};

export type CandidateDateResult = MeetingDateRange & {
  candidateDateRangeId: number;
  rank: number;
  availableCount: number;
  availableMembers: DatePollMember[];
  unavailableMembers: DatePollMember[];
};

export type DatePollResultsData = {
  meetingId: number;
  totalParticipantCount: number;
  respondedParticipantCount: number;
  candidateDateResults: CandidateDateResult[];
};

export type SubmitDatePollResponseRequest = {
  candidateDateRangeIds: number[];
};

export type UpdateCandidateDatesRequest = {
  dateRanges: MeetingDateRange[];
};

export type ConfirmMeetingDateRequest = {
  candidateDateRangeId: number;
};

export type CreateMeetingRequest = {
  name: string;
  location: string | null;
  participantMemberIds: number[];
  schedule: {
    type: MeetingScheduleType;
    dateRanges: MeetingDateRange[];
  };
};

export type CreateMeetingData = {
  meetingId: number;
};

export type UpdateMeetingRequest = {
  name: string;
  location: string | null;
  startDate: string | null;
  endDate: string | null;
};

export type MeetingMembersData = {
  items: MeetingMemberDto[];
};

export type MeetingMemberDto = {
  groupMemberId: number;
  nickname: string;
  profileImageUrl: string | null;
  isMe: boolean;
};

import { notFound } from "next/navigation";

import MeetupCandidateEditContainer from "@/features/meetup/components/MeetupCandidateEditContainer";

export default async function MeetupCandidateEditPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const meetingId = Number(id);

  if (!Number.isInteger(meetingId) || meetingId <= 0) notFound();

  return <MeetupCandidateEditContainer meetingId={meetingId} />;
}

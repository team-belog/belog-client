import { notFound } from "next/navigation";

import MeetupRespondContainer from "@/features/meetup/components/MeetupRespondContainer";

export default async function MeetupRespondPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ role?: string; edit?: string }>;
}) {
  const { id } = await params;
  const { role, edit } = await searchParams;
  const meetingId = Number(id);

  if (!Number.isInteger(meetingId) || meetingId <= 0) notFound();

  return (
    <MeetupRespondContainer
      meetingId={meetingId}
      isHost={role === "host"}
      isEdit={edit === "1"}
    />
  );
}

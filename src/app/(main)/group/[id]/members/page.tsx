import { notFound } from "next/navigation";

import GroupMembersContainer from "@/features/group/components/GroupMembersContainer";

export default async function GroupMembersPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const groupId = Number(id);

  if (!Number.isInteger(groupId) || groupId <= 0) notFound();

  return <GroupMembersContainer groupId={groupId} />;
}

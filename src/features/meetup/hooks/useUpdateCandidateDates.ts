import { useMutation, useQueryClient } from "@tanstack/react-query";
import { updateCandidateDates } from "@/features/meetup/api/meetupApi";
import { meetupKeys } from "@/features/meetup/hooks/meetupKeys";
import { groupKeys } from "@/features/group/hooks/groupKeys";
import type { UpdateCandidateDatesRequest } from "@/features/meetup/types";
import type { ApiError } from "@/lib/apiError";

export function useUpdateCandidateDates(meetingId: number) {
  const queryClient = useQueryClient();

  return useMutation<void, ApiError, UpdateCandidateDatesRequest>({
    mutationFn: (body) => updateCandidateDates(meetingId, body),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: meetupKeys.datePoll(meetingId),
      });
      queryClient.invalidateQueries({
        queryKey: meetupKeys.datePollResults(meetingId),
      });
      queryClient.invalidateQueries({ queryKey: groupKeys.all });
    },
  });
}

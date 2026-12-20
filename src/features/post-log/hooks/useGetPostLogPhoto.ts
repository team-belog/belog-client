import { useQuery } from "@tanstack/react-query";
import { getPostLogPhoto } from "@/features/post-log/api/postLogApi";

export function useGetPostLogPhoto(photoId: number) {
    return useQuery({
        queryKey: ["postLogPhoto", photoId],
        queryFn: () => getPostLogPhoto(photoId),
        enabled: !!photoId,
        staleTime: 0,
    });
}

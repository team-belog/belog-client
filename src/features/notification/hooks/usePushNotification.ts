import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";

import { notificationKeys } from "@/features/notification/hooks/notificationKeys";
import { useReadNotification } from "@/features/notification/hooks/useReadNotification";
import { registerPushDevice } from "@/features/notification/utils/pushDevice";

type PushWorkerMessage =
  | { type: "PUSH_RECEIVED" }
  | { type: "NOTIFICATION_CLICK"; path: string; notificationId: number | null };

const NOTIFICATION_ID_PARAM = "notificationId";

export function usePushNotification() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { mutate: readNotification } = useReadNotification();

  useEffect(() => {
    registerPushDevice().catch(() => {});
  }, []);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const notificationId = Number(params.get(NOTIFICATION_ID_PARAM));
    if (!notificationId) return;

    readNotification(notificationId);
    params.delete(NOTIFICATION_ID_PARAM);
    const query = params.toString();
    router.replace(`${window.location.pathname}${query ? `?${query}` : ""}`);
  }, [readNotification, router]);

  useEffect(() => {
    if (!("serviceWorker" in navigator)) return;

    const handleMessage = (event: MessageEvent<PushWorkerMessage>) => {
      const message = event.data;

      if (message?.type === "PUSH_RECEIVED") {
        queryClient.invalidateQueries({ queryKey: notificationKeys.list() });
      }

      if (message?.type === "NOTIFICATION_CLICK") {
        if (message.notificationId) readNotification(message.notificationId);
        router.push(message.path);
      }
    };

    navigator.serviceWorker.addEventListener("message", handleMessage);
    return () =>
      navigator.serviceWorker.removeEventListener("message", handleMessage);
  }, [queryClient, readNotification, router]);
}

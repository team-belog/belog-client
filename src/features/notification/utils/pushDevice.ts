import { registerDevice } from "@/features/notification/api/notificationApi";
import { getFcmToken } from "@/lib/firebase";

const DEVICE_ID_KEY = "belog-push-device-id";

function getOrCreateDeviceId() {
  try {
    const saved = localStorage.getItem(DEVICE_ID_KEY);
    if (saved) return saved;

    const deviceId = crypto.randomUUID();
    localStorage.setItem(DEVICE_ID_KEY, deviceId);
    return deviceId;
  } catch {
    return crypto.randomUUID();
  }
}

export function isPushSupported() {
  return "Notification" in window && "serviceWorker" in navigator;
}

export async function registerPushDevice() {
  if (!isPushSupported() || Notification.permission !== "granted") return;

  const fcmToken = await getFcmToken();
  if (!fcmToken) return;

  await registerDevice(getOrCreateDeviceId(), { fcmToken });
}

import { Platform } from "react-native";
import * as Notifications from "expo-notifications";

const ID = "spm-daily-reminder";

export async function ensurePermission(): Promise<boolean> {
  if (Platform.OS === "web") return false;
  const { status } = await Notifications.getPermissionsAsync();
  if (status === "granted") return true;
  const req = await Notifications.requestPermissionsAsync();
  return req.status === "granted";
}

export async function scheduleDailyReminder(time: string): Promise<boolean> {
  if (Platform.OS === "web") return false;
  const ok = await ensurePermission();
  if (!ok) return false;
  const [h, m] = time.split(":").map((n) => parseInt(n, 10));
  if (Number.isNaN(h) || Number.isNaN(m)) return false;
  await cancelDailyReminder();
  await Notifications.scheduleNotificationAsync({
    identifier: ID,
    content: {
      title: "Time to study 📚",
      body: "Keep your streak alive — a quick session counts.",
      sound: "default",
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DAILY,
      hour: h,
      minute: m,
    },
  });
  return true;
}

export async function cancelDailyReminder(): Promise<void> {
  if (Platform.OS === "web") return;
  try {
    await Notifications.cancelScheduledNotificationAsync(ID);
  } catch {
    // ignore
  }
}

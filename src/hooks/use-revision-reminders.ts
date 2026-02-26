import { useEffect, useCallback } from "react";
import { getRevisionDueNotes } from "@/lib/storage";

export function useRevisionReminders() {
  const requestPermission = useCallback(async () => {
    if (!("Notification" in window)) return false;
    if (Notification.permission === "granted") return true;
    if (Notification.permission === "denied") return false;
    const result = await Notification.requestPermission();
    return result === "granted";
  }, []);

  const checkAndNotify = useCallback(() => {
    if (Notification.permission !== "granted") return;
    const due = getRevisionDueNotes();
    if (due.length === 0) return;
    new Notification("📚 SmartNote Revision Reminder", {
      body: `You have ${due.length} note${due.length > 1 ? "s" : ""} due for revision!`,
      icon: "/favicon.ico",
    });
  }, []);

  useEffect(() => {
    checkAndNotify();
    const interval = setInterval(checkAndNotify, 30 * 60 * 1000); // every 30 min
    return () => clearInterval(interval);
  }, [checkAndNotify]);

  return { requestPermission, notificationSupported: "Notification" in window };
}

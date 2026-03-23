"use client";

import { useEffect } from "react";
import { toast } from "sonner";
import { useAuth } from "@/lib/hooks/useAuth";
import { useGetNotificationsQuery } from "@/lib/redux/features/notifications/notificationsApiSlice";

export function AchievementToastListener() {
    const { isAuthenticated } = useAuth();
    const isAuth = isAuthenticated();
    const { data: notifications = [] } = useGetNotificationsQuery(
        { limit: 10 },
        { skip: !isAuth, pollingInterval: 60_000 },
    );

    useEffect(() => {
        if (typeof window === "undefined") {
            return;
        }

        notifications
            .filter((notification) => notification.type === "ACHIEVEMENT_UNLOCKED")
            .forEach((notification) => {
                const storageKey = `achievement-toast:${notification.id}`;
                if (sessionStorage.getItem(storageKey)) {
                    return;
                }

                sessionStorage.setItem(storageKey, "1");
                toast.success(notification.title, {
                    description: notification.body || "A new achievement has been unlocked.",
                });
            });
    }, [notifications]);

    return null;
}

"use client";

import { useEffect, useState, Suspense } from "react";

import { VerificationBadge, type OverlayPayload } from "./VerificationBadge";

function readOverlayTokenFromHash(): string | null {
    if (typeof window === "undefined") return null;
    const hash = window.location.hash.replace(/^#/, "");
    if (!hash) return null;
    const params = new URLSearchParams(hash);
    return params.get("token");
}

function OverlayInner() {
    const [data, setData] = useState<OverlayPayload | null>(null);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const token = readOverlayTokenFromHash();
        if (!token) {
            setError(
                "Missing overlay token in URL fragment. Use the copied link from stream prep (#token=…).",
            );
            return;
        }
        let cancelled = false;
        (async () => {
            try {
                const res = await fetch(`/api/v1/match-rooms/overlay/data`, {
                    headers: { Authorization: `Bearer ${token}` },
                });
                const json = (await res.json()) as {
                    status: boolean;
                    message: string;
                    data: OverlayPayload | null;
                };
                if (!json.status || !json.data) {
                    throw new Error(json.message || "Failed to load overlay");
                }
                if (!cancelled) setData(json.data);
            } catch (e) {
                if (!cancelled) {
                    setError(e instanceof Error ? e.message : "Load failed");
                }
            }
        })();
        return () => {
            cancelled = true;
        };
    }, []);

    return <VerificationBadge data={data} error={error} />;
}

export default function MatchRoomOverlayPage() {
    return (
        <Suspense fallback={<VerificationBadge />}>
            <OverlayInner />
        </Suspense>
    );
}

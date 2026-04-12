"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useState, Suspense } from "react";

type OverlayPayload = {
  roomCode: string;
  verificationCode: string;
};

function OverlayInner() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token");
  const [data, setData] = useState<OverlayPayload | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!token) {
      setError("Missing token query parameter");
      return;
    }
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch(
          `/api/v1/match-rooms/overlay/data?token=${encodeURIComponent(token)}`,
        );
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
  }, [token]);

  if (error) {
    return (
      <div
        style={{
          color: "#f87171",
          fontFamily: "system-ui, sans-serif",
          padding: 16,
          fontSize: 14,
        }}
      >
        {error}
      </div>
    );
  }

  if (!data) {
    return (
      <div
        style={{
          color: "#94a3b8",
          fontFamily: "system-ui, sans-serif",
          padding: 16,
          fontSize: 14,
        }}
      >
        Loading…
      </div>
    );
  }

  return (
    <div
      style={{
        display: "inline-flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: "12px 20px",
        background: "rgba(0,0,0,0.82)",
        border: "2px solid #22d3ee",
        borderRadius: 8,
        fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
        color: "#f8fafc",
        minWidth: 280,
      }}
    >
      <div style={{ fontSize: 11, letterSpacing: 2, opacity: 0.85 }}>
        ONEVONE VERIFY
      </div>
      <div style={{ fontSize: 10, marginTop: 6, opacity: 0.7 }}>
        Room {data.roomCode}
      </div>
      <div
        style={{
          fontSize: 28,
          fontWeight: 700,
          letterSpacing: 4,
          marginTop: 8,
          color: "#22d3ee",
        }}
      >
        {data.verificationCode}
      </div>
    </div>
  );
}

export default function MatchRoomOverlayPage() {
  return (
    <Suspense
      fallback={
        <div style={{ color: "#94a3b8", padding: 16, fontFamily: "system-ui" }}>
          Loading…
        </div>
      }
    >
      <OverlayInner />
    </Suspense>
  );
}

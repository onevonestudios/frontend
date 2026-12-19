"use client";

import { AccessTicket, TicketLink, TicketLoading } from "@/app/auth/AccessTicket";
import { Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";


function safeDecode(str: string | null): string {
  if (!str) return "Something went wrong during sign in.";
  try {
    return decodeURIComponent(str);
  } catch {
    return str;
  }
}

function friendlyMessage(raw: string): string {
  if (raw.includes("status code 400") || raw.includes("400")) {
    return "You cancelled sign in or the authorization could not be completed.";
  }
  if (raw.toLowerCase().includes("access_denied") || raw.toLowerCase().includes("cancelled")) {
    return "Authorization was cancelled.";
  }
  return raw;
}

function AuthErrorContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const raw = searchParams.get("error");
  const decoded = safeDecode(raw);
  const message = friendlyMessage(decoded);

  return (
    <AccessTicket label="Player sign in" title="Sign in incomplete" alert>
      <p>{message}</p>
      <TicketLink />
      <button type="button" onClick={() => router.back()}>Go back</button>
    </AccessTicket>
  );
}

export default function AuthErrorPage() {
    return (
        <Suspense fallback={<TicketLoading />}>
            <AuthErrorContent />
        </Suspense>
    );
}

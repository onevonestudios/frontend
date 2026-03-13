"use client";

import { Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { XCircle } from "lucide-react";
import Link from "next/link";

import { AuthLayout, AuthLogo, AuthCard } from "@/components/auth";
import { Button } from "@/components/ui/button";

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
    <AuthLayout>
      <AuthLogo />
      <AuthCard
        title="Sign in did not complete"
        description={message}
      >
        <div className="flex flex-col items-center gap-6 py-6">
          <div className="rounded-full bg-destructive/10 p-4">
            <XCircle className="h-12 w-12 text-destructive" />
          </div>
          <p className="text-center text-sm text-muted-foreground">
            You can try again or return to sign in.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
            <Button asChild variant="outline" className="rounded-xl">
              <Link href="/signin">Back to sign in</Link>
            </Button>
            <Button
              onClick={() => router.back()}
              variant="ghost"
              className="rounded-xl"
            >
              Go back
            </Button>
          </div>
        </div>
      </AuthCard>
    </AuthLayout>
  );
}

export default function AuthErrorPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-muted/30">
          <div className="animate-pulse text-muted-foreground">Loading...</div>
        </div>
      }
    >
      <AuthErrorContent />
    </Suspense>
  );
}

"use client";

/** Shell shown while the sign-in client bundle loads (redirect from protected routes, Suspense). */
export function SignInSkeleton() {
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col relative overflow-hidden font-display">
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px]" />
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-white/50 to-white/80" />
      <div className="h-1 w-full bg-gradient-to-r from-primary via-primary/80 to-primary/60 z-20" />
      <div className="flex-1 flex items-center justify-center p-6 relative z-10">
        <div className="w-full max-w-[420px] space-y-8">
          <div className="flex flex-col items-center gap-4">
            <div className="h-12 w-48 rounded-lg bg-gray-200/80 animate-pulse" />
            <div className="h-4 w-56 rounded bg-gray-200/80 animate-pulse" />
          </div>
          <div className="rounded-[1.75rem] border border-gray-200 bg-white/80 p-8 sm:p-10 shadow-xl space-y-4">
            <div className="h-10 w-full rounded-xl bg-gray-100 animate-pulse" />
            <div className="h-10 w-full rounded-xl bg-gray-100 animate-pulse" />
            <div className="h-12 w-full rounded-xl bg-primary/20 animate-pulse" />
          </div>
        </div>
      </div>
    </div>
  );
}

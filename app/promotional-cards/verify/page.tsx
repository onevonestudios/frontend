"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useMemo } from "react";
import { Loader2, ShieldCheck, XCircle } from "lucide-react";
import { useGetPromotionalCardVerificationQuery } from "@/lib/redux/features/promotional-cards/promotionalCardsApiSlice";
import { Button } from "@/components/ui/button";

function PromotionalCardVerifyContent() {
    const searchParams = useSearchParams();
    const code = useMemo(() => {
        const raw = searchParams.get("code")?.trim() ?? "";
        const normalized = raw.toUpperCase();
        return /^[A-Z0-9]{10}$/.test(normalized) ? normalized : "";
    }, [searchParams]);

    const { data, isLoading, isError } = useGetPromotionalCardVerificationQuery(code, {
        skip: !code,
    });

    return (
        <div className="min-h-[70vh] flex flex-col items-center justify-center px-4 py-16 bg-muted/30">
            <div className="w-full max-w-md rounded-3xl border border-border/50 bg-card/95 p-8 shadow-xl backdrop-blur-sm">
                <h1 className="text-2xl font-black font-heading tracking-tight text-center mb-2">
                    Pass verification
                </h1>
                <p className="text-sm text-muted-foreground text-center mb-8">
                    Scan a promotional card QR or enter the 10-character code from the pass.
                </p>

                {!code && (
                    <div className="flex flex-col items-center gap-4 text-center text-muted-foreground text-sm">
                        <XCircle className="size-10 opacity-40" />
                        <p>Add <code className="rounded bg-muted px-1.5 py-0.5 text-xs">?code=XXXXXXXXXX</code> to the URL.</p>
                        <Button asChild variant="outline" className="rounded-xl">
                            <Link href="/dashboard/promotional-cards">My passes</Link>
                        </Button>
                    </div>
                )}

                {code && isLoading && (
                    <div className="flex flex-col items-center gap-3 py-8">
                        <Loader2 className="size-10 animate-spin text-primary" />
                        <p className="text-sm text-muted-foreground">Checking code…</p>
                    </div>
                )}

                {code && !isLoading && isError && (
                    <div className="text-center text-sm text-destructive">Could not verify. Try again later.</div>
                )}

                {code && !isLoading && data && !data.valid && (
                    <div className="flex flex-col items-center gap-4 text-center">
                        <XCircle className="size-12 text-destructive/80" />
                        <p className="font-semibold">Unknown or invalid code</p>
                        <p className="text-sm text-muted-foreground">This code is not recognized.</p>
                    </div>
                )}

                {code && !isLoading && data && data.valid && (
                    <div className="space-y-6">
                        <div className="flex flex-col items-center gap-2">
                            <ShieldCheck className="size-14 text-emerald-500" />
                            <p className="font-bold text-lg">Verified pass</p>
                            <p className="text-xs font-mono text-muted-foreground tracking-widest">{code}</p>
                        </div>
                        <dl className="grid grid-cols-2 gap-3 text-sm">
                            <dt className="text-muted-foreground">Skill tier</dt>
                            <dd className="font-bold text-right">{data.skillTier}</dd>
                            <dt className="text-muted-foreground">Division</dt>
                            <dd className="font-bold text-right">{data.tierType}</dd>
                            <dt className="text-muted-foreground">Status</dt>
                            <dd className="font-bold text-right">{data.status}</dd>
                            <dt className="text-muted-foreground">Source</dt>
                            <dd className="font-bold text-right">{data.provenance}</dd>
                        </dl>
                        <p className="text-xs text-muted-foreground text-center">
                            Face value does not reduce league entry fees — this pass is eligibility only.
                        </p>
                    </div>
                )}

                <div className="mt-8 flex justify-center">
                    <Button asChild variant="ghost" className="rounded-xl text-muted-foreground">
                        <Link href="/">Home</Link>
                    </Button>
                </div>
            </div>
        </div>
    );
}

export default function PromotionalCardVerifyPage() {
    return (
        <Suspense
            fallback={
                <div className="min-h-[50vh] flex items-center justify-center">
                    <Loader2 className="size-10 animate-spin text-primary" />
                </div>
            }
        >
            <PromotionalCardVerifyContent />
        </Suspense>
    );
}

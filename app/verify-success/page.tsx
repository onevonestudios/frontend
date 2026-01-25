"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { CheckCircle2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { AuthLayout, AuthCard, AuthLogo } from "@/components/auth";

export default function VerifySuccessPage() {
    const router = useRouter();

    useEffect(() => {
        // Auto-redirect to dashboard after 5 seconds
        const timer = setTimeout(() => {
            router.push("/dashboard");
        }, 5000);

        return () => clearTimeout(timer);
    }, [router]);

    return (
        <AuthLayout>
            <AuthLogo />

            <AuthCard
                title="You're Ready for the Pitch!"
                description="Your account is now verified. Start your journey in League 20 or jump into the Pro Tiers."
                className="text-center"
            >
                {/* Success Icon */}
                <div className="flex justify-center">
                    <div className="size-20 rounded-full bg-green-100 flex items-center justify-center">
                        <CheckCircle2 className="size-12 text-green-500" />
                    </div>
                </div>

                {/* CTA Button */}
                <Button asChild className="w-full h-12" size="lg">
                    <Link href="/dashboard">Go to Dashboard</Link>
                </Button>

                {/* Auto-redirect notice */}
                <p className="text-sm text-muted-foreground text-center">
                    Redirecting automatically in a few seconds...
                </p>
            </AuthCard>
        </AuthLayout>
    );
}

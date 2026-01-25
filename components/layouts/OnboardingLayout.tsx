"use client";

import Link from "next/link";
import { CheckCircle, Circle } from "lucide-react";
import { Logo } from "@/components/brand";
import { cn } from "@/lib/utils";
import { SITE_CONFIG } from "@/lib/constants";

interface OnboardingStep {
    label: string;
    href: string;
}

const ONBOARDING_STEPS: OnboardingStep[] = [
    { label: "Profile", href: "/onboarding/profile" },
    { label: "Connections", href: "/onboarding/connection" },
    { label: "Streaming", href: "/onboarding/streaming" },
    { label: "Ready", href: "/onboarding/ready" },
];

interface OnboardingLayoutProps {
    children: React.ReactNode;
    currentStep: number;
}

/**
 * Layout for onboarding flow with step indicator
 */
export function OnboardingLayout({ children, currentStep }: OnboardingLayoutProps) {
    return (
        <div className="min-h-screen bg-background flex flex-col">
            {/* Header */}
            <header className="border-b border-border p-6">
                <div className="max-w-4xl mx-auto flex items-center justify-between">
                    <Link href="/">
                        <Logo size="sm" />
                    </Link>

                    {/* Step Indicator */}
                    <div className="hidden sm:flex items-center gap-2">
                        {ONBOARDING_STEPS.map((step, index) => (
                            <div key={step.label} className="flex items-center">
                                <div
                                    className={cn(
                                        "flex items-center gap-2 px-3 py-1 rounded-full text-sm font-medium",
                                        index < currentStep
                                            ? "text-primary"
                                            : index === currentStep
                                                ? "bg-primary/10 text-primary"
                                                : "text-muted-foreground"
                                    )}
                                >
                                    {index < currentStep ? (
                                        <CheckCircle className="size-4" />
                                    ) : (
                                        <Circle className="size-4" />
                                    )}
                                    {step.label}
                                </div>
                                {index < ONBOARDING_STEPS.length - 1 && (
                                    <div
                                        className={cn(
                                            "w-8 h-px mx-2",
                                            index < currentStep ? "bg-primary" : "bg-border"
                                        )}
                                    />
                                )}
                            </div>
                        ))}
                    </div>
                </div>
            </header>

            {/* Content */}
            <main className="flex-1 flex items-center justify-center p-6">
                <div className="w-full max-w-xl">{children}</div>
            </main>

            {/* Footer */}
            <footer className="border-t border-border p-4 text-center text-sm text-muted-foreground">
                {SITE_CONFIG.copyright}
            </footer>
        </div>
    );
}

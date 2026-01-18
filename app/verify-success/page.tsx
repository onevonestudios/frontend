"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { CheckCircle2 } from "lucide-react";

const VerifySuccess = () => {
    const router = useRouter();

    useEffect(() => {
        // Auto-redirect to dashboard after 5 seconds
        const timer = setTimeout(() => {
            router.push("/dashboard");
        }, 5000);

        return () => clearTimeout(timer);
    }, [router]);

    return (
        <div
            className="relative flex h-auto min-h-screen w-full flex-col overflow-x-hidden"
            style={{ backgroundColor: "#fcf9f8", fontFamily: '"Spline Sans", "Noto Sans", sans-serif' }}
        >
            <div className="layout-container flex h-full grow flex-col">
                {/* Main Content */}
                <div className="px-4 md:px-40 flex flex-1 justify-center py-5">
                    <div className="layout-content-container flex flex-col w-full max-w-[512px] py-5 flex-1 items-center">
                        <div className="w-full" style={{ height: "100px" }}></div>

                        {/* Success Icon */}
                        <div className="mb-6">
                            <div className="size-20 rounded-full flex items-center justify-center" style={{ backgroundColor: "#d1fae5" }}>
                                <CheckCircle2 className="size-12" style={{ color: "#10b981" }} />
                            </div>
                        </div>

                        <h1
                            className="tracking-light text-[32px] font-bold leading-tight px-4 text-center pb-3 pt-6"
                            style={{ color: "#1c110d" }}
                        >
                            You're Ready for the Pitch!
                        </h1>
                        <p className="text-base font-normal leading-normal pb-3 pt-1 px-4 text-center max-w-md" style={{ color: "#1c110d" }}>
                            Your account is now verified. Start your journey in League 20 or jump into the Pro Tiers.
                        </p>

                        {/* CTA Button */}
                        <div className="flex px-4 py-3 justify-center mt-4">
                            <Link
                                href="/dashboard"
                                className="flex min-w-[84px] max-w-[480px] cursor-pointer items-center justify-center overflow-hidden rounded-full h-12 px-5 text-base font-bold leading-normal tracking-[0.015em] transition-all hover:opacity-90"
                                style={{ backgroundColor: "#f68055", color: "#1c110d" }}
                            >
                                <span className="truncate">Go to Dashboard</span>
                            </Link>
                        </div>

                        {/* Auto-redirect notice */}
                        <p className="text-sm mt-4 text-center" style={{ color: "#9c5f49" }}>
                            Redirecting automatically in a few seconds...
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default VerifySuccess;

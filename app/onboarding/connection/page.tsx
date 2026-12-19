"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Wifi, Upload, ArrowRight, ArrowLeft } from "lucide-react";
import { SetupStep } from "@/components/onboarding/Matchday";
import s from "@/components/onboarding/matchday.module.css";
import { trackEvent } from "@/lib/analytics/track";

const OnboardingConnection = () => {
    const router = useRouter();

    useEffect(() => {
        trackEvent("Onboarding Step Viewed", { step: "connection" });
    }, []);

    const handleContinue = () => {
        router.push("/onboarding/ready");
    };

    const handleBack = () => {
        router.push("/onboarding/streaming");
    };

    return (
        <SetupStep
            step={3}
            title="Connection check"
            description="Check your network before kick-off. These sample results show what a good connection looks like."
            actions={<>
                <button className={s.secondary} onClick={handleBack}><ArrowLeft size={16} /> Back</button>
                <button className={s.primary} onClick={handleContinue}>Continue <ArrowRight size={16} /></button>
            </>}
        >
            <div className={s.grid}>
                <div className={s.ticket}>
                    <div className={s.body}>
                        <span className={s.crest}><Wifi /></span>
                        <div><p className={s.label}>Ping (latency)</p><h2>24 ms</h2></div>
                    </div>
                    <div className={s.stub}>Low latency helps keep controls responsive.</div>
                </div>
                <div className={s.ticket}>
                    <div className={s.body}>
                        <span className={s.crest}><Upload /></span>
                        <div><p className={s.label}>Upload speed</p><h2>12 Mbps</h2></div>
                    </div>
                    <div className={s.stub}>Steady uploads keep your stream smooth.</div>
                </div>
            </div>
            <details className={s.panel}>
                <summary className="cursor-pointer font-bold">Why do I need this?</summary>
                <p className={s.copy}>A busy network can cause lag or interrupt a broadcast. Pause downloads and use a wired connection when possible.</p>
            </details>
        </SetupStep>
    );
};

export default OnboardingConnection;

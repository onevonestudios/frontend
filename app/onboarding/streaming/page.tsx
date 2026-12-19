"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Radio } from "lucide-react";
import { SetupStep, StreamPass } from "@/components/onboarding/Matchday";
import s from "@/components/onboarding/matchday.module.css";
import { trackEvent } from "@/lib/analytics/track";

const OnboardingStreaming = () => {
    const router = useRouter();

    useEffect(() => {
        trackEvent("Onboarding Step Viewed", { step: "streaming" });
    }, []);
    const [twitchLinked, setTwitchLinked] = useState(false);
    const [youtubeLinked, setYoutubeLinked] = useState(true);

    const handleNext = () => {
        router.push("/onboarding/connection");
    };

    return (
        <SetupStep
            step={2}
            title="Link your stream"
            description="Live streaming is required for competitive matches so results can be verified."
            actions={<>
                <button className={s.secondary} onClick={handleNext}>Set up later (unranked only)</button>
                <button className={s.primary} onClick={handleNext}>Next step <ArrowRight size={16} /></button>
            </>}
        >
            <div className={s.grid}>
                <StreamPass name="Twitch" linked={twitchLinked} connect={() => setTwitchLinked(true)} />
                <StreamPass name="YouTube" linked={youtubeLinked} connect={() => setYoutubeLinked(true)} />
            </div>
            <section className={s.panel}>
                <h2 className="flex items-center gap-2"><Radio size={24} /> Automated overlays</h2>
                <p className="mt-2 text-sm text-slate-600">Premium includes live scoreboards and match stats without extra OBS configuration.</p>
            </section>
        </SetupStep>
    );
};

export default OnboardingStreaming;

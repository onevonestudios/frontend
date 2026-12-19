"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Trophy, Flag } from "lucide-react";
import { SetupStep } from "@/components/onboarding/Matchday";
import s from "@/components/onboarding/matchday.module.css";
import { trackEvent } from "@/lib/analytics/track";

const OnboardingReady = () => {
    const router = useRouter();

    useEffect(() => {
        trackEvent("Onboarding Step Viewed", { step: "ready" });
    }, []);
    const [selectedLeague, setSelectedLeague] = useState<"rookie" | "competitor">("rookie");

    const handleGotoDashboard = () => {
        router.push("/dashboard");
    };

    return (
        <SetupStep
            step={4}
            title="Choose your first league"
            description="Pick a starting tier. You can change your preferences later in settings."
            actions={<>
                <p className="max-w-xs text-xs text-slate-600">
                    By entering, you agree to our <Link className="underline" href="/terms">Terms of Service</Link> and Fair Play Policy.
                </p>
                <button className={s.primary} onClick={handleGotoDashboard}>Go to Dashboard <ArrowRight size={16} /></button>
            </>}
        >
            <fieldset className={s.grid}>
                <legend className="sr-only">Starting tier</legend>
                {([
                    { id: "rookie", title: "Rookie", tier: "League 20", icon: Flag, details: "Free practice · No stakes" },
                    { id: "competitor", title: "Competitor", tier: "Pro tiers 1–19", icon: Trophy, details: "Paid entry · Prize pools and rankings" },
                ] as const).map(({ id, title, tier, icon: Icon, details }) => (
                    <label key={id} className={`${s.ticket} cursor-pointer`}>
                        <span className={s.body}>
                            <span className={s.crest}><Icon /></span>
                            <span>
                                <span className={s.label}>{tier}</span>
                                <strong className="block text-xl font-extrabold tracking-tight">{title}</strong>
                            </span>
                            <input
                                className="ml-auto size-5 shrink-0 accent-[#101d30]"
                                type="radio"
                                name="league"
                                value={id}
                                checked={selectedLeague === id}
                                onChange={() => setSelectedLeague(id)}
                            />
                        </span>
                        <span className={s.stub}>{details}</span>
                    </label>
                ))}
            </fieldset>
            <section className={s.panel}>
                <h2>How it works<span>.</span></h2>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    Wins move you closer to promotion. Losses can lead to relegation. Finish in the top eight of a paid league to share the prize pool.
                </p>
            </section>
        </SetupStep>
    );
};

export default OnboardingReady;

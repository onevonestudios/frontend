"use client";

import { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Loader2, Check, ChevronsUpDown } from "lucide-react";
import { SetupStep } from "@/components/onboarding/Matchday";
import s from "@/components/onboarding/matchday.module.css";
import { RouteGuard } from "@/components/auth/RouteGuard";
import { useGetMeQuery, useUpdateProfileMutation } from "@/lib/redux/features/users/usersApiSlice";
import { getBrowserTimezone, getSupportedTimezones } from "@/lib/utils/date-time";
import { toast } from "sonner";
import {
    Command,
    CommandEmpty,
    CommandGroup,
    CommandInput,
    CommandItem,
    CommandList,
} from "@/components/ui/command";
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { trackEvent } from "@/lib/analytics/track";

const OnboardingProfile = () => {
    const router = useRouter();

    useEffect(() => {
        trackEvent("Onboarding Step Viewed", { step: "profile" });
    }, []);
    const { data: user } = useGetMeQuery();
    const [updateProfile, { isLoading: isUpdating }] = useUpdateProfileMutation();
    const [editedName, setDisplayName] = useState<string>();
    const [editedTimezone, setTimezone] = useState<string>();
    const displayName = editedName ?? user?.profile?.displayName ?? "";
    const timezone = editedTimezone ?? (user?.profile?.timezone || getBrowserTimezone());
    const [timezoneOpen, setTimezoneOpen] = useState(false);
    const timezoneOptions = useMemo(() => getSupportedTimezones(), []);

    const handleContinue = async () => {
        const trimmed = displayName.trim();
        if (trimmed || timezone) {
            try {
                await updateProfile({
                    ...(trimmed ? { displayName: trimmed } : {}),
                    ...(timezone ? { timezone } : {}),
                }).unwrap();
            } catch {
                toast.error("Failed to save your profile details. You can update them later in Profile.");
            }
        }
        router.push("/onboarding/streaming");
    };

    const handleSkip = () => {
        router.push("/onboarding/streaming");
    };

    return (
        <RouteGuard requireAuth>
            <SetupStep
                step={1}
                title="Your player profile"
                description="Choose how opponents see you and the time zone for your fixtures."
                actions={<>
                    <button className={s.secondary} disabled={isUpdating} onClick={handleSkip}>Skip for now</button>
                    <button className={s.primary} disabled={isUpdating} onClick={handleContinue}>
                        Confirm identity & continue
                        {isUpdating ? <Loader2 className="size-4 animate-spin" /> : <ArrowRight size={16} />}
                    </button>
                    <p className="w-full text-xs text-slate-600">
                        By continuing, you agree to our <Link href="/terms" className="underline">Terms of Service</Link>.
                    </p>
                </>}
            >
                <div className={s.grid}>
                    <div className={s.ticket}>
                        <div className={s.body}>
                            <span className={s.crest}>{displayName.trim().slice(0, 2).toUpperCase() || "01"}</span>
                            <div className="min-w-0">
                                <p className={s.label}>Player pass</p>
                                <h2 className="truncate">{displayName.trim() || "New player"}</h2>
                            </div>
                        </div>
                        <div className={s.stub}><span className="break-all">{timezone.replace(/_/g, " ")}</span></div>
                    </div>
                    <div className="min-w-0 space-y-5">
                        <div className="space-y-2">
                            <label className="block text-sm font-medium" htmlFor="displayname">
                                Display name (optional)
                            </label>
                            <input
                                className="block w-full px-4 py-3 bg-white border border-gray-200 focus:border-primary focus:ring-1 focus:ring-primary rounded-lg placeholder-gray-400 shadow-sm transition-colors"
                                id="displayname"
                                placeholder="e.g. The Sharp Shooter"
                                type="text"
                                value={displayName}
                                onChange={(e) => setDisplayName(e.target.value)}
                            />
                        </div>

                        {/* Timezone Selector */}
                        <div className="space-y-2">
                            <label className="block text-sm font-medium" htmlFor="timezone">
                                Timezone
                            </label>
                            <Popover open={timezoneOpen} onOpenChange={setTimezoneOpen}>
                                <PopoverTrigger asChild>
                                    <Button
                                        variant="outline"
                                        id="timezone"
                                        role="combobox"
                                        aria-expanded={timezoneOpen}
                                        className="w-full truncate px-4 py-6 bg-white border border-gray-200 hover:bg-white hover:border-primary focus:border-primary focus:ring-1 focus:ring-primary rounded-lg shadow-sm transition-colors justify-between font-normal"
                                    >
                                        {timezone
                                            ? timezoneOptions.find((tz) => tz === timezone)?.replace(/_/g, ' ')
                                            : "Select timezone..."}
                                        <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                                    </Button>
                                </PopoverTrigger>
                                <PopoverContent className="w-[var(--radix-popover-trigger-width)] p-0" align="start">
                                    <Command>
                                        <CommandInput placeholder="Search timezone..." />
                                        <CommandList>
                                            <CommandEmpty>No timezone found.</CommandEmpty>
                                            <CommandGroup>
                                                {timezoneOptions.map((tz) => (
                                                    <CommandItem
                                                        key={tz}
                                                        value={tz.replace(/_/g, ' ')}
                                                        onSelect={() => {
                                                            setTimezone(tz);
                                                            setTimezoneOpen(false);
                                                        }}
                                                    >
                                                        <Check
                                                            className={cn(
                                                                "mr-2 h-4 w-4",
                                                                timezone === tz ? "opacity-100" : "opacity-0"
                                                            )}
                                                        />
                                                        {tz.replace(/_/g, ' ')}
                                                    </CommandItem>
                                                ))}
                                            </CommandGroup>
                                        </CommandList>
                                    </Command>
                                </PopoverContent>
                            </Popover>
                        </div>

                    </div>
                </div>
            </SetupStep>
        </RouteGuard>
    );
};

export default OnboardingProfile;

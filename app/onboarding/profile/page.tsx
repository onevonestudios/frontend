"use client";

import { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Upload, ChevronRight, Lock, CheckCircle, ArrowRight, Loader2, Check, ChevronsUpDown } from "lucide-react";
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
    const [displayName, setDisplayName] = useState("");
    const [timezone, setTimezone] = useState(getBrowserTimezone());
    const [timezoneOpen, setTimezoneOpen] = useState(false);
    const timezoneOptions = useMemo(() => getSupportedTimezones(), []);

    useEffect(() => {
        if (user?.profile?.displayName) {
            setDisplayName(user.profile.displayName);
        }
        if (user?.profile?.timezone) {
            setTimezone(user.profile.timezone);
        }
    }, [user?.profile?.displayName, user?.profile?.timezone]);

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
        <div className="min-h-screen bg-muted flex items-center justify-center relative overflow-hidden">
            {/* Background Decoration */}
            <div className="absolute inset-0 z-0 opacity-40 pointer-events-none overflow-hidden">
                <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] rounded-full bg-primary blur-[120px]"></div>
                <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] rounded-full bg-[#50957e] blur-[120px]"></div>
            </div>

            {/* Main Container */}
            <div className="relative z-10 w-full max-w-4xl p-4 sm:p-6 lg:p-8">
                {/* Glassmorphic Modal */}
                <div className="bg-white/85 backdrop-blur-xl rounded-xl shadow-2xl overflow-hidden flex flex-col w-full border border-white/30">
                    {/* Stepper Header */}
                    <div className="border-b border-gray-200/50 bg-white/50 p-6">
                        <div className="flex flex-col gap-4">
                            {/* Progress Bar */}
                            <div className="flex items-center justify-between text-sm font-medium mb-1">
                                <span className="text-primary">Step 1 of 4</span>
                                <span className="text-muted-foreground">25% Completed</span>
                            </div>
                            <div className="h-2 w-full bg-gray-200 rounded-full overflow-hidden">
                                <div className="h-full bg-primary rounded-full transition-all duration-500 ease-out" style={{ width: "25%" }}></div>
                            </div>
                            {/* Breadcrumbs */}
                            <div className="flex flex-wrap items-center gap-2 text-sm sm:text-base mt-2">
                                <div className="flex items-center font-semibold">
                                    <span className="flex items-center justify-center w-6 h-6 rounded-full bg-primary text-primary-foreground text-xs mr-2">1</span>
                                    Profile
                                </div>
                                <ChevronRight className="size-4 text-gray-300" />
                                <div className="flex items-center text-muted-foreground">Streaming</div>
                                <ChevronRight className="size-4 text-gray-300" />
                                <div className="flex items-center text-muted-foreground">Speed Test</div>
                                <ChevronRight className="size-4 text-gray-300" />
                                <div className="flex items-center text-muted-foreground">Ready</div>
                            </div>
                        </div>
                    </div>

                    {/* Content Body */}
                    <div className="p-8 sm:p-12 flex flex-col items-center">
                        {/* Headline */}
                        <div className="text-center max-w-2xl mb-10">
                            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight mb-3">
                                Welcome to the Pitch, <span className="text-primary">Commander!</span>
                            </h1>
                            <p className="text-muted-foreground text-lg">
                                Let's finalize your identity before your first match. This is how opponents will see you.
                            </p>
                        </div>

                        <div className="flex flex-col lg:flex-row gap-10 w-full max-w-3xl">
                            {/* Left Column: Upload */}
                            <div className="flex-1 flex flex-col items-center justify-center">
                                <div className="w-full relative group cursor-pointer">
                                    <div className="w-full aspect-square max-w-[280px] mx-auto rounded-full border-2 border-dashed border-primary/40 group-hover:border-primary bg-muted/50 flex flex-col items-center justify-center p-6 transition-colors duration-300">
                                        <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300">
                                            <Upload className="size-10 text-primary" />
                                        </div>
                                        <p className="font-bold text-lg mb-1">Team Logo</p>
                                        <p className="text-muted-foreground text-sm text-center">Drag & drop or click</p>
                                    </div>
                                    {/* Hover Button */}
                                    <div className="absolute bottom-4 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                                        <button className="bg-white text-xs font-bold py-2 px-4 rounded-full shadow-lg border border-gray-100">
                                            Browse Files
                                        </button>
                                    </div>
                                </div>
                            </div>

                            {/* Right Column: Form */}
                            <div className="flex-1 flex flex-col justify-center gap-6">
                                {/* Call Sign Input */}
                                <div className="space-y-2">
                                    <label className="block text-sm font-medium" htmlFor="callsign">
                                        Lifetime Call Sign
                                    </label>
                                    <div className="relative">
                                        <input
                                            className="block w-full pl-4 pr-10 py-3 bg-gray-100 border-transparent focus:border-primary focus:bg-white focus:ring-0 rounded-lg font-semibold shadow-sm cursor-not-allowed opacity-80"
                                            id="callsign"
                                            readOnly
                                            type="text"
                                            value="Commander_X"
                                        />
                                        <div className="absolute inset-y-0 right-0 flex items-center pr-3">
                                            <CheckCircle className="size-5 text-primary" />
                                        </div>
                                    </div>
                                    <p className="text-xs text-muted-foreground flex items-center gap-1">
                                        <Lock className="size-3" />
                                        This ID is permanently linked to your account.
                                    </p>
                                </div>

                                {/* Display Name Input */}
                                <div className="space-y-2">
                                    <label className="block text-sm font-medium" htmlFor="displayname">
                                        Display Name (Optional)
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
                                                role="combobox"
                                                aria-expanded={timezoneOpen}
                                                className="w-full px-4 py-6 bg-white border border-gray-200 hover:bg-white hover:border-primary focus:border-primary focus:ring-1 focus:ring-primary rounded-lg shadow-sm transition-colors justify-between font-normal"
                                            >
                                                {timezone
                                                    ? timezoneOptions.find((tz) => tz === timezone)?.replace(/_/g, ' ')
                                                    : "Select timezone..."}
                                                <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                                            </Button>
                                        </PopoverTrigger>
                                        <PopoverContent className="w-[300px] p-0" align="start">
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
                    </div>

                    {/* Footer Actions */}
                    <div className="bg-gray-50/50 p-6 sm:px-12 flex flex-col-reverse sm:flex-row items-center justify-between gap-4 border-t border-gray-100">
                        <button
                            type="button"
                            onClick={handleSkip}
                            disabled={isUpdating}
                            className="text-muted-foreground hover:text-foreground text-sm font-medium transition-colors disabled:opacity-50"
                        >
                            Skip for now
                        </button>
                        <button
                            type="button"
                            onClick={handleContinue}
                            disabled={isUpdating}
                            className="w-full sm:w-auto bg-primary hover:bg-primary/90 text-primary-foreground font-bold py-3 px-8 rounded-lg shadow-lg hover:shadow-primary/30 transition-all transform hover:-translate-y-0.5 flex items-center justify-center gap-2 disabled:opacity-70"
                        >
                            {isUpdating ? <Loader2 className="size-4 animate-spin" /> : null}
                            Confirm Identity & Continue
                            {!isUpdating && <ArrowRight className="size-4" />}
                        </button>
                    </div>
                </div>

                {/* Helper text */}
                <p className="text-center text-xs text-muted-foreground mt-6 opacity-60">
                    © 2024 oneVoneStudios Inc. By continuing, you agree to our <Link href="/terms" className="underline">Terms of Service</Link>.
                </p>
            </div>
        </div>
        </RouteGuard>
    );
};

export default OnboardingProfile;

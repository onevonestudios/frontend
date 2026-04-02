"use client";

import { useState, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import { Loader2, CheckCircle2, AlertCircle, Lock, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PasswordInput } from "@/components/ui/password-input";
import { Label } from "@/components/ui/label";
import { RouteGuard } from "@/components/auth/RouteGuard";
import { useSetPasswordMutation } from "@/lib/redux/features/users/usersApiSlice";
import { toast } from "sonner";
import { Logo } from "@/components/brand";

const PASSWORD_MIN_LENGTH = 8;
const PASSWORD_REGEX = /^(?=.*[A-Za-z])(?=.*\d)/;

function SetPasswordContent() {
    const searchParams = useSearchParams();
    const router = useRouter();
    const redirect = searchParams.get("redirect") || "/dashboard";

    const [setPassword, { isLoading }] = useSetPasswordMutation();
    const [formData, setFormData] = useState({
        password: "",
        confirmPassword: "",
    });
    const [error, setError] = useState("");

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError("");

        if (formData.password.length < PASSWORD_MIN_LENGTH) {
            setError("Password must be at least 8 characters long.");
            return;
        }

        if (!PASSWORD_REGEX.test(formData.password)) {
            setError("Password must contain at least one letter and one number.");
            return;
        }

        if (formData.password !== formData.confirmPassword) {
            setError("Passwords do not match.");
            return;
        }

        try {
            await setPassword({ password: formData.password }).unwrap();
            toast.success("Password set", {
                description: "You can now sign in with email and password. Redirecting...",
            });
            setTimeout(() => router.push(redirect), 800);
        } catch (err: unknown) {
            const message = err && typeof err === "object" && "data" in err && typeof (err as { data?: { message?: string } }).data?.message === "string"
                ? (err as { data: { message: string } }).data.message
                : "Failed to set password.";
            setError(message);
        }
    };

    const handleSkip = () => {
        if (typeof window !== "undefined") {
            sessionStorage.setItem("password-setup-skipped", "1");
        }
        router.push(redirect);
    };

    return (
        <div className="min-h-screen bg-gray-50 flex flex-col relative overflow-hidden font-display selection:bg-primary/20 selection:text-primary">
            <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px]" />
            <div className="absolute inset-0 bg-gradient-to-b from-transparent via-white/50 to-white/80" />

            <div className="h-1 w-full bg-gradient-to-r from-primary via-primary/80 to-primary/60 shadow-[0_0_20px_rgba(var(--primary),0.2)] z-20" />

            <div className="flex-1 flex items-center justify-center p-6 relative z-10">
                <div className="w-full max-w-[420px] space-y-8">
                    <div className="text-center space-y-6">
                        <Link href="/" className="inline-block">
                            <Logo size="lg" className="justify-center" />
                        </Link>
                        <p className="text-gray-500 font-medium">Secure your account</p>
                    </div>

                    <div className="relative group">
                        <div className="absolute -inset-0.5 bg-gradient-to-b from-primary/10 to-primary/5 rounded-[2rem] blur opacity-75 group-hover:opacity-100 transition duration-1000 group-hover:duration-200" />
                        <div className="relative overflow-hidden rounded-[1.75rem] border border-gray-200 bg-white/80 backdrop-blur-xl shadow-2xl shadow-gray-200/50 p-8 sm:p-10">
                            <div className="absolute -top-24 -right-24 w-48 h-48 bg-primary/5 blur-[60px] rounded-full pointer-events-none" />
                            <div className="absolute -bottom-24 -left-24 w-48 h-48 bg-primary/5 blur-[60px] rounded-full pointer-events-none" />

                            <div className="relative z-10 space-y-6">
                                <div className="text-center">
                                    <div className="mx-auto size-12 rounded-xl bg-primary/10 flex items-center justify-center mb-4 text-primary border border-primary/20">
                                        <Lock className="size-6" />
                                    </div>
                                    <h1 className="text-2xl font-black tracking-tight font-heading text-gray-900">Set a password</h1>
                                    <p className="text-gray-500 mt-2 text-sm">
                                        Set a password so you can sign in with email if you unlink your social account. You can do this later from your profile.
                                    </p>
                                </div>

                                <form onSubmit={handleSubmit} className="space-y-5">
                                    {error && (
                                        <div className="bg-red-50 text-red-600 text-sm p-3 rounded-xl flex items-center gap-2 border border-red-100">
                                            <AlertCircle className="size-4 shrink-0" />
                                            {error}
                                        </div>
                                    )}

                                    <div className="space-y-4">
                                        <div className="space-y-1.5">
                                            <Label htmlFor="password" className="text-xs font-bold text-gray-500 uppercase tracking-wider ml-1">
                                                New password
                                            </Label>
                                            <div className="relative group/input">
                                                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 size-4 text-gray-400 group-focus-within/input:text-primary transition-colors z-10" />
                                                <PasswordInput
                                                    id="password"
                                                    placeholder="••••••••"
                                                    value={formData.password}
                                                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                                    className="h-12 pl-11 bg-gray-50 border-gray-200 text-gray-900 placeholder:text-gray-400 focus:border-primary focus:ring-primary/20 rounded-xl transition-all"
                                                    disabled={isLoading}
                                                />
                                            </div>
                                            <p className="text-[10px] text-gray-400 ml-1 font-medium">At least 8 characters, one letter and one number.</p>
                                        </div>

                                        <div className="space-y-1.5">
                                            <Label htmlFor="confirmPassword" className="text-xs font-bold text-gray-500 uppercase tracking-wider ml-1">
                                                Confirm password
                                            </Label>
                                            <div className="relative group/input">
                                                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 size-4 text-gray-400 group-focus-within/input:text-primary transition-colors z-10" />
                                                <PasswordInput
                                                    id="confirmPassword"
                                                    placeholder="••••••••"
                                                    value={formData.confirmPassword}
                                                    onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                                                    className="h-12 pl-11 bg-gray-50 border-gray-200 text-gray-900 placeholder:text-gray-400 focus:border-primary focus:ring-primary/20 rounded-xl transition-all"
                                                    disabled={isLoading}
                                                />
                                            </div>
                                        </div>
                                    </div>

                                    <div className="space-y-3 pt-2">
                                        <Button 
                                            type="submit" 
                                            className="w-full h-12 text-sm font-bold uppercase tracking-widest rounded-xl shadow-lg shadow-primary/20 transition-all hover:scale-[1.02] active:scale-[0.98]" 
                                            disabled={isLoading}
                                        >
                                            {isLoading ? (
                                                <>
                                                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                                    Setting password...
                                                </>
                                            ) : (
                                                <>
                                                    <CheckCircle2 className="mr-2 h-4 w-4" />
                                                    Set password
                                                </>
                                            )}
                                        </Button>
                                        <Button
                                            type="button"
                                            variant="ghost"
                                            className="w-full h-12 text-sm font-bold uppercase tracking-widest rounded-xl text-gray-500 hover:text-gray-900 hover:bg-gray-100 transition-colors"
                                            onClick={handleSkip}
                                            disabled={isLoading}
                                        >
                                            I&apos;ll do this later
                                            <ArrowRight className="ml-2 h-4 w-4 opacity-50" />
                                        </Button>
                                    </div>
                                </form>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default function SetPasswordPage() {
    return (
        <RouteGuard requireAuth>
            <Suspense
                fallback={
                    <div className="min-h-screen flex items-center justify-center bg-gray-50">
                        <Loader2 className="size-8 animate-spin text-primary" />
                    </div>
                }
            >
                <SetPasswordContent />
            </Suspense>
        </RouteGuard>
    );
}

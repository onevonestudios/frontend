"use client";

import { useState, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { Loader2, CheckCircle2, AlertCircle, Eye, EyeOff, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RouteGuard } from "@/components/auth/RouteGuard";
import { useSetPasswordMutation } from "@/lib/redux/features/users/usersApiSlice";
import { toast } from "sonner";

const PASSWORD_MIN_LENGTH = 8;
const PASSWORD_REGEX = /^(?=.*[A-Za-z])(?=.*\d)/;

function SetPasswordContent() {
    const searchParams = useSearchParams();
    const router = useRouter();
    const redirect = searchParams.get("redirect") || "/dashboard";

    const [setPassword, { isLoading }] = useSetPasswordMutation();
    const [showPassword, setShowPassword] = useState(false);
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
        <div className="min-h-screen flex items-center justify-center bg-muted/30 p-4 font-display">
            <div className="bg-card border border-border/50 rounded-2xl p-8 max-w-md w-full shadow-lg">
                <div className="text-center mb-8">
                    <div className="mx-auto size-12 rounded-xl bg-primary/10 flex items-center justify-center mb-4 text-primary">
                        <Lock className="size-6" />
                    </div>
                    <h1 className="text-2xl font-black tracking-tight font-heading">Set a password</h1>
                    <p className="text-muted-foreground mt-2">
                        Set a password so you can sign in with email if you unlink your social account. You can do this later from your profile.
                    </p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6">
                    {error && (
                        <div className="bg-red-50 text-red-600 text-sm p-3 rounded-lg flex items-center gap-2">
                            <AlertCircle className="size-4 shrink-0" />
                            {error}
                        </div>
                    )}

                    <div className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="password">New password</Label>
                            <div className="relative">
                                <Input
                                    id="password"
                                    type={showPassword ? "text" : "password"}
                                    placeholder="••••••••"
                                    value={formData.password}
                                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                    className="pr-10"
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-3 top-2.5 text-muted-foreground hover:text-foreground transition-colors"
                                >
                                    {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                                </button>
                            </div>
                            <p className="text-[10px] text-muted-foreground">At least 8 characters, one letter and one number.</p>
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="confirmPassword">Confirm password</Label>
                            <Input
                                id="confirmPassword"
                                type="password"
                                placeholder="••••••••"
                                value={formData.confirmPassword}
                                onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                            />
                        </div>
                    </div>

                    <div className="space-y-3">
                        <Button type="submit" className="w-full" disabled={isLoading}>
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
                            className="w-full text-muted-foreground"
                            onClick={handleSkip}
                        >
                            I&apos;ll do this later
                        </Button>
                    </div>
                </form>
            </div>
        </div>
    );
}

export default function SetPasswordPage() {
    return (
        <RouteGuard requireAuth>
            <Suspense
                fallback={
                    <div className="min-h-screen flex items-center justify-center bg-muted/30">
                        <Loader2 className="size-8 animate-spin text-primary" />
                    </div>
                }
            >
                <SetPasswordContent />
            </Suspense>
        </RouteGuard>
    );
}

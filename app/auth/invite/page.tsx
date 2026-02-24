"use client";

import { useState, useEffect, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { Loader2, CheckCircle2, AlertCircle, Eye, EyeOff, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useCompleteSetupMutation } from "@/lib/redux/features/users/usersApiSlice";
import { setTokens } from "@/lib/redux/api/apiSlice";
import { toast } from "sonner";

function InvitePageContent() {
    const searchParams = useSearchParams();
    const router = useRouter();
    const token = searchParams.get("token");

    const [completeSetup, { isLoading }] = useCompleteSetupMutation();
    const [showPassword, setShowPassword] = useState(false);
    const [formData, setFormData] = useState({
        password: "",
        confirmPassword: "",
    });
    const [error, setError] = useState("");

    useEffect(() => {
        if (!token) {
            setError("Invalid invitation link. Please check your email and try again.");
        }
    }, [token]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError("");

        if (!token) {
            setError("Missing invitation token.");
            return;
        }

        if (formData.password.length < 8) {
            setError("Password must be at least 8 characters long.");
            return;
        }

        if (formData.password !== formData.confirmPassword) {
            setError("Passwords do not match.");
            return;
        }

        try {
            const result = await completeSetup({
                token,
                password: formData.password,
            }).unwrap();

            // Set tokens and redirect
            setTokens(result.accessToken, result.refreshToken);

            toast.success("Account Setup Complete", {
                description: "Welcome to oneVone! Redirecting to dashboard...",
            });

            // Small delay to show success message
            setTimeout(() => {
                router.push("/admin/dashboard");
            }, 1500);
        } catch (err: any) {
            setError(err?.data?.message || "Failed to complete setup. The link may have expired.");
        }
    };

    if (error && !token) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-muted/30 p-4">
                <div className="bg-card border border-border/50 rounded-2xl p-8 max-w-md w-full text-center shadow-lg">
                    <div className="mx-auto size-12 rounded-full bg-red-100 flex items-center justify-center mb-4">
                        <AlertCircle className="size-6 text-red-600" />
                    </div>
                    <h1 className="text-xl font-bold mb-2">Invalid Invitation</h1>
                    <p className="text-muted-foreground mb-6">
                        The invitation link is missing or invalid. Please check the link in your email.
                    </p>
                    <Button onClick={() => router.push("/signin")}>
                        Back to Sign In
                    </Button>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen flex items-center justify-center bg-muted/30 p-4 font-display">
            <div className="bg-card border border-border/50 rounded-2xl p-8 max-w-md w-full shadow-lg">
                <div className="text-center mb-8">
                    <div className="mx-auto size-12 rounded-xl bg-primary/10 flex items-center justify-center mb-4 text-primary">
                        <Lock className="size-6" />
                    </div>
                    <h1 className="text-2xl font-black tracking-tight font-heading">Setup Your Account</h1>
                    <p className="text-muted-foreground mt-2">
                        Create a password to complete your admin account setup.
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
                            <Label htmlFor="password">New Password</Label>
                            <div className="relative">
                                <Input
                                    id="password"
                                    type={showPassword ? "text" : "password"}
                                    placeholder="••••••••"
                                    value={formData.password}
                                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                    className="pr-10"
                                    required
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-3 top-2.5 text-muted-foreground hover:text-foreground transition-colors"
                                >
                                    {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                                </button>
                            </div>
                            <p className="text-[10px] text-muted-foreground">Must be at least 8 characters long.</p>
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="confirmPassword">Confirm Password</Label>
                            <Input
                                id="confirmPassword"
                                type="password"
                                placeholder="••••••••"
                                value={formData.confirmPassword}
                                onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                                required
                            />
                        </div>
                    </div>

                    <Button type="submit" className="w-full" disabled={isLoading}>
                        {isLoading ? (
                            <>
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                Setting up...
                            </>
                        ) : (
                            <>
                                <CheckCircle2 className="mr-2 h-4 w-4" />
                                Complete Setup
                            </>
                        )}
                    </Button>
                </form>
            </div>
        </div>
    );
}

export default function InvitePage() {
    return (
        <Suspense fallback={
            <div className="min-h-screen flex items-center justify-center bg-muted/30">
                <Loader2 className="size-8 animate-spin text-primary" />
            </div>
        }>
            <InvitePageContent />
        </Suspense>
    );
}

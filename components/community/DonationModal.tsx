"use client";

import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { loadStripe } from "@stripe/stripe-js";
import { Elements, PaymentElement, useStripe, useElements } from "@stripe/react-stripe-js";
import { useSupportPlatformMutation } from "@/lib/redux/features/wallet/walletApiSlice";
import { Loader2, CheckCircle2, Heart } from "lucide-react";
import { toast } from "sonner";
import { useTheme } from "next-themes";

const stripePublishableKey = process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY || "";
const stripePromise = stripePublishableKey ? loadStripe(stripePublishableKey) : null;

const CheckoutForm = ({ onSuccess, onCancel }: { onSuccess: () => void, onCancel: () => void }) => {
    const stripe = useStripe();
    const elements = useElements();
    const [isProcessing, setIsProcessing] = useState(false);
    const [errorMessage, setErrorMessage] = useState<string | null>(null);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!stripe || !elements) return;

        setIsProcessing(true);
        setErrorMessage(null);

        const { error, paymentIntent } = await stripe.confirmPayment({
            elements,
            confirmParams: {
                return_url: window.location.href, // Ideally a success page
            },
            redirect: "if_required",
        });

        if (error) {
            setErrorMessage(error.message || "An unexpected error occurred.");
            setIsProcessing(false);
        } else if (paymentIntent && paymentIntent.status === "succeeded") {
            // Payment succeeded
            onSuccess();
            setIsProcessing(false);
        } else {
            setErrorMessage("Payment failed. Please try again.");
            setIsProcessing(false);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-6">
            <PaymentElement />
            {errorMessage && <p className="text-sm text-destructive font-medium">{errorMessage}</p>}
            <div className="flex gap-3">
                <Button type="button" variant="outline" onClick={onCancel} disabled={isProcessing} className="flex-1">
                    Cancel
                </Button>
                <Button type="submit" disabled={!stripe || isProcessing} className="flex-1">
                    {isProcessing ? <Loader2 className="mr-2 size-4 animate-spin" /> : null}
                    Pay Now
                </Button>
            </div>
        </form>
    );
};

interface DonationModalProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
}

export function DonationModal({ open, onOpenChange }: DonationModalProps) {
    const [amount, setAmount] = useState("10");
    const [clientSecret, setClientSecret] = useState<string | null>(null);
    const [step, setStep] = useState<"amount" | "payment" | "success">("amount");
    const [supportPlatform, { isLoading }] = useSupportPlatformMutation();
    const { theme } = useTheme();

    const handleAmountSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        const amountNum = parseFloat(amount);
        if (isNaN(amountNum) || amountNum < 1) {
            toast.error("Please enter a valid amount (minimum $1)");
            return;
        }

        try {
            const result = await supportPlatform({ amountCents: Math.round(amountNum * 100) }).unwrap();
            setClientSecret(result.clientSecret);
            setStep("payment");
        } catch (error) {
            toast.error("Failed to initialize payment");
            console.error(error);
        }
    };

    const handleSuccess = () => {
        setStep("success");
        toast.success("Thank you for your support!");
    };

    const reset = () => {
        setStep("amount");
        setClientSecret(null);
        setAmount("10");
    };

    // Reset state when modal closes
    useEffect(() => {
        if (!open) {
            // Small delay to avoid flickering while closing
            const timer = setTimeout(() => reset(), 300);
            return () => clearTimeout(timer);
        }
    }, [open]);

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-md max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                    <div className="mx-auto bg-primary/10 p-3 rounded-full mb-4">
                        <Heart className="size-6 text-primary fill-primary" />
                    </div>
                    <DialogTitle className="text-center text-xl">Support the Platform</DialogTitle>
                    <DialogDescription className="text-center">
                        Help us keep the servers running and develop new features.
                    </DialogDescription>
                </DialogHeader>

                {step === "amount" && (
                    <form onSubmit={handleAmountSubmit} className="space-y-6 py-4">
                        <div className="space-y-2">
                            <Label htmlFor="amount">Donation Amount (USD)</Label>
                            <div className="relative">
                                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground font-bold">$</span>
                                <Input
                                    id="amount"
                                    type="number"
                                    min="1"
                                    step="1"
                                    value={amount}
                                    onChange={(e) => setAmount(e.target.value)}
                                    className="pl-7 text-lg font-bold h-12"
                                    placeholder="10"
                                    autoFocus
                                />
                            </div>
                            <div className="flex gap-2 mt-2">
                                {["5", "10", "20", "50"].map((val) => (
                                    <Button
                                        key={val}
                                        type="button"
                                        variant={amount === val ? "default" : "outline"}
                                        size="sm"
                                        className="flex-1"
                                        onClick={() => setAmount(val)}
                                    >
                                        ${val}
                                    </Button>
                                ))}
                            </div>
                        </div>
                        <DialogFooter>
                            <Button type="submit" disabled={isLoading} className="w-full h-11 text-base">
                                {isLoading ? <Loader2 className="mr-2 size-4 animate-spin" /> : null}
                                Continue to Payment
                            </Button>
                        </DialogFooter>
                    </form>
                )}

                {step === "payment" && clientSecret && stripePromise && (
                    <div className="py-2">
                        <Elements 
                            stripe={stripePromise} 
                            options={{ 
                                clientSecret, 
                                appearance: { 
                                    theme: theme === 'dark' ? 'night' : 'stripe',
                                    variables: {
                                        colorPrimary: '#0f172a',
                                    }
                                } 
                            }}
                        >
                            <CheckoutForm onSuccess={handleSuccess} onCancel={() => setStep("amount")} />
                        </Elements>
                    </div>
                )}

                {step === "success" && (
                    <div className="py-8 flex flex-col items-center text-center space-y-6">
                        <div className="size-20 rounded-full bg-green-100 flex items-center justify-center text-green-600 animate-in zoom-in duration-300">
                            <CheckCircle2 className="size-10" />
                        </div>
                        <div className="space-y-2">
                            <h3 className="text-2xl font-bold">Thank You!</h3>
                            <p className="text-muted-foreground max-w-[260px] mx-auto">
                                Your support means the world to us and helps keep the platform growing.
                            </p>
                        </div>
                        <Button onClick={() => onOpenChange(false)} className="w-full h-11">
                            Close
                        </Button>
                    </div>
                )}
            </DialogContent>
        </Dialog>
    );
}

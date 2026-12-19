"use client";

import { useState } from "react";
import { ArrowRight, CheckCircle, Loader2 } from "lucide-react";
import { toast } from "sonner";

export function WaitlistForm() {
  const [email, setEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!email || !email.includes("@")) {
      toast.error("Please enter a valid email address");
      return;
    }
    setIsLoading(true);
    try {
      // Preserve the simulated signup until the waitlist API is available.
      await new Promise(resolve => setTimeout(resolve, 1500));
      setIsSubmitted(true);
      toast.success("You've been added to the waitlist!");
    } catch {
      toast.error("Something went wrong. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }

  if (isSubmitted) {
    return (
      <div role="status" className="space-y-3 text-sm">
        <p className="flex items-center gap-2 font-bold"><CheckCircle /> You’re on the list!</p>
        <p className="break-words">We’ll notify you at <strong>{email}</strong> when your spot is ready.</p>
        <button className="font-bold underline underline-offset-4" onClick={() => { setIsSubmitted(false); setEmail(""); }}>
          Register another email
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3">
      <label htmlFor="email" className="text-sm font-semibold">Email address</label>
      <input
        id="email" type="email" autoComplete="email" placeholder="you@example.com"
        required disabled={isLoading} value={email} onChange={e => setEmail(e.target.value)}
        className="h-12 min-w-0 rounded-xl bg-white px-4 outline-offset-2"
      />
      <button disabled={isLoading} className="flex h-12 items-center justify-center gap-3 rounded-full bg-[#101d30] text-sm font-bold text-white hover:bg-slate-700">
        {isLoading ? <>Joining… <Loader2 className="size-4 animate-spin" /></> : <>Join waitlist <ArrowRight size={18} /></>}
      </button>
    </form>
  );
}

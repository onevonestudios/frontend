"use client";

import { useState } from "react";
import Link from "next/link";
import { Trophy, Globe2, ArrowRight, CheckCircle2, Rocket, Sparkles, User, Mail, MapPin } from "lucide-react";
import { Logo } from "@/components/brand";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

export default function PilotPage() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    country: "",
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.email || !formData.country) {
      toast.error("Please fill in the required fields");
      return;
    }

    setIsSubmitting(true);
    
    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 1500));
    
    setIsSubmitting(false);
    setIsSuccess(true);
    toast.success("Registration successful! Welcome to the pilot.");
  };

  return (
    <div className="min-h-screen bg-background text-foreground font-display selection:bg-primary/20 flex flex-col relative overflow-hidden">
      {/* Background decorations */}
      <div className="absolute top-0 inset-x-0 h-screen bg-gradient-to-b from-primary/10 via-background to-background pointer-events-none -z-10" />
      <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] bg-primary/20 blur-[120px] rounded-full pointer-events-none -z-10" />
      <div className="absolute top-[20%] right-[-10%] w-[40%] h-[40%] bg-emerald-500/10 blur-[120px] rounded-full pointer-events-none -z-10" />
      <div className="absolute inset-0 bg-[url('/grid-pattern.svg')] opacity-[0.03] pointer-events-none -z-10" />

      {/* Navbar */}
      <header className="px-6 md:px-12 h-20 flex items-center justify-between border-b border-border/10 backdrop-blur-md sticky top-0 z-50">
        <Link href="/" className="z-50 relative shrink-0">
          <Logo size="md" />
        </Link>
        <div className="flex items-center gap-4">
          <Link href="/signin" className="text-sm font-bold text-muted-foreground hover:text-foreground transition-colors">
            Log In
          </Link>
        </div>
      </header>

      <main className="flex-1 max-w-[1200px] w-full mx-auto px-6 py-12 md:py-20 grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-24 items-center">
        {/* Left Column - Copy */}
        <div className="space-y-8 relative z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-black uppercase tracking-widest">
            <Rocket className="size-4" />
            Exclusive Pilot Program
          </div>
          
          <div className="space-y-4">
            <h1 className="text-5xl md:text-6xl lg:text-7xl font-black font-heading tracking-tight leading-[1.1]">
              Shape the Future of <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-emerald-400">1v1 eSports</span>
            </h1>
            <p className="text-lg md:text-xl text-muted-foreground font-medium max-w-lg leading-relaxed">
              oneVoneStudios is the ultimate 1v1 football eSports platform. We're looking for 20 passionate players to join our exclusive pilot phase.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-4">
            <div className="p-5 rounded-2xl bg-card border border-border/50 flex flex-col gap-3 relative overflow-hidden group hover:border-primary/50 transition-colors">
              <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
              <div className="size-12 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
                <Trophy className="size-6" />
              </div>
              <div>
                <h3 className="font-bold text-lg font-heading">Compete & Earn</h3>
                <p className="text-sm text-muted-foreground font-medium mt-1">Battle in curated leagues, climb the ranks, and earn rewards.</p>
              </div>
            </div>
            
            <div className="p-5 rounded-2xl bg-card border border-border/50 flex flex-col gap-3 relative overflow-hidden group hover:border-emerald-500/50 transition-colors">
              <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
              <div className="size-12 rounded-xl bg-emerald-500/10 text-emerald-500 flex items-center justify-center shrink-0">
                <Globe2 className="size-6" />
              </div>
              <div>
                <h3 className="font-bold text-lg font-heading">Global Arena</h3>
                <p className="text-sm text-muted-foreground font-medium mt-1">Match up against players from around the world seamlessly.</p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column - Form */}
        <div className="relative z-10 w-full max-w-md mx-auto lg:mx-0 lg:ml-auto">
          <div className="absolute -inset-1 bg-gradient-to-br from-primary/20 to-emerald-500/20 rounded-[2.5rem] blur-xl opacity-50" />
          
          <div className="relative bg-card/80 backdrop-blur-xl border border-border/50 rounded-[2rem] p-8 shadow-2xl">
            {isSuccess ? (
              <div className="flex flex-col items-center justify-center py-10 text-center space-y-4">
                <div className="size-20 rounded-full bg-emerald-500/10 text-emerald-500 flex items-center justify-center mb-2">
                  <CheckCircle2 className="size-10" />
                </div>
                <h3 className="text-2xl font-black font-heading text-foreground">You're on the list!</h3>
                <p className="text-muted-foreground font-medium text-sm max-w-[250px]">
                  Thanks for registering your interest. We'll be in touch soon with the next steps.
                </p>
                <Button 
                  onClick={() => setIsSuccess(false)} 
                  variant="outline" 
                  className="mt-6 rounded-xl font-bold"
                >
                  Register another
                </Button>
              </div>
            ) : (
              <>
                <div className="mb-8">
                  <h2 className="text-2xl font-black font-heading flex items-center gap-2">
                    <Sparkles className="size-5 text-primary" />
                    Claim Your Spot
                  </h2>
                  <p className="text-sm text-muted-foreground font-medium mt-2">
                    Only <span className="text-foreground font-bold">20 spots</span> available for the pilot phase. Register now to secure early access.
                  </p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-5">
                  <div className="space-y-2">
                    <label htmlFor="fullName" className="text-xs font-bold text-muted-foreground uppercase tracking-widest flex items-center gap-2">
                      <User className="size-3.5" /> Full Name <span className="text-muted-foreground/50 lowercase normal-case text-[10px]">(Optional)</span>
                    </label>
                    <input
                      id="fullName"
                      name="fullName"
                      type="text"
                      value={formData.fullName}
                      onChange={handleChange}
                      placeholder="John Doe"
                      className="w-full h-12 rounded-xl border-2 border-border/50 bg-background/50 px-4 text-sm font-bold focus:border-primary focus:ring-0 transition-all outline-none"
                    />
                  </div>

                  <div className="space-y-2">
                    <label htmlFor="email" className="text-xs font-bold text-muted-foreground uppercase tracking-widest flex items-center gap-2">
                      <Mail className="size-3.5" /> Email Address <span className="text-rose-500">*</span>
                    </label>
                    <input
                      id="email"
                      name="email"
                      type="email"
                      required
                      value={formData.email}
                      onChange={handleChange}
                      placeholder="john@example.com"
                      className="w-full h-12 rounded-xl border-2 border-border/50 bg-background/50 px-4 text-sm font-bold focus:border-primary focus:ring-0 transition-all outline-none"
                    />
                  </div>

                  <div className="space-y-2">
                    <label htmlFor="country" className="text-xs font-bold text-muted-foreground uppercase tracking-widest flex items-center gap-2">
                      <MapPin className="size-3.5" /> Country <span className="text-rose-500">*</span>
                    </label>
                    <input
                      id="country"
                      name="country"
                      type="text"
                      required
                      value={formData.country}
                      onChange={handleChange}
                      placeholder="United Kingdom"
                      className="w-full h-12 rounded-xl border-2 border-border/50 bg-background/50 px-4 text-sm font-bold focus:border-primary focus:ring-0 transition-all outline-none"
                    />
                  </div>

                  <Button 
                    type="submit" 
                    disabled={isSubmitting}
                    className="w-full h-14 rounded-xl text-base font-black uppercase tracking-wide bg-primary hover:bg-primary/90 text-primary-foreground transition-all flex items-center justify-center gap-2 mt-4"
                  >
                    {isSubmitting ? (
                      <div className="size-5 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
                    ) : (
                      <>
                        Join Pilot Phase <ArrowRight className="size-5" />
                      </>
                    )}
                  </Button>
                  
                  <p className="text-[10px] text-center text-muted-foreground font-medium pt-2">
                    By registering, you agree to our terms of service and privacy policy.
                  </p>
                </form>
              </>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

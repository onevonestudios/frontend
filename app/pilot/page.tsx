"use client";

import { useState, useEffect } from "react";
import { PILOT_COUNTRY_NAMES } from "@/lib/pilot-country-names";
import Link from "next/link";
import Image from "next/image";
import {
  Trophy,
  ArrowRight,
  CheckCircle2,
  Rocket,
  User,
  Mail,
  Gamepad2,
  ShieldCheck,
  MonitorSmartphone,
  Star,
  ChevronDown,
  Zap,
  Globe2,
} from "lucide-react";
import { Logo } from "@/components/brand";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { toast } from "sonner";

export default function PilotPage() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [isApplicationDialogOpen, setIsApplicationDialogOpen] = useState(false);
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    platform: "",
    preferredVersion: "",
    skillLevel: "",
    gamertag: "",
    country: "",
    excitementNote: "",
    agreedToTerms: false,
  });

  // Handle scroll for navbar transparency
  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>,
  ) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleSelectChange = (name: string, value: string) => {
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleCheckboxChange = (checked: boolean) => {
    setFormData((prev) => ({
      ...prev,
      agreedToTerms: checked,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (
      !formData.fullName ||
      !formData.email ||
      !formData.platform ||
      !formData.preferredVersion ||
      !formData.skillLevel ||
      !formData.gamertag ||
      !formData.country ||
      !formData.agreedToTerms
    ) {
      toast.error("Please fill in all required fields and agree to terms.");
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch("/api/v1/pilot-applications", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          fullName: formData.fullName.trim(),
          email: formData.email.trim(),
          platform: formData.platform,
          preferredVersion: formData.preferredVersion,
          skillLevel: formData.skillLevel,
          gamertag: formData.gamertag.trim(),
          country: formData.country,
          excitementNote: formData.excitementNote.trim() || undefined,
          agreedToTerms: formData.agreedToTerms,
        }),
      });
      const json = await res.json().catch(() => ({}));

      if (!res.ok) {
        const raw = json?.message;
        const msg = Array.isArray(raw) ? raw.join(" ") : raw || "Something went wrong. Please try again.";
        toast.error(msg);
        return;
      }

      if (!json?.status) {
        toast.error(json?.message || "Request failed.");
        return;
      }

      setIsSuccess(true);
      toast.success(json?.message || "Application submitted! Check your email for confirmation.");
    } catch {
      toast.error("Network error. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const scrollToForm = () => {
    const form = document.getElementById('application-form');
    if (form) {
      form.scrollIntoView({ behavior: 'smooth' });
    }
    setIsApplicationDialogOpen(true);
  };

  return (
    <div className="min-h-screen bg-background text-foreground font-display selection:bg-primary/20 flex flex-col relative overflow-x-hidden">
      {/* Background ambient glowing orbs */}
      <div className="fixed top-[-20%] left-[-10%] w-[50%] h-[50%] bg-primary/5 blur-[150px] rounded-full pointer-events-none -z-10" />
      <div className="fixed top-[20%] right-[-10%] w-[40%] h-[40%] bg-emerald-500/5 blur-[150px] rounded-full pointer-events-none -z-10" />

      {/* Navbar */}
      <header 
        className={`px-6 md:px-12 h-20 flex items-center justify-between sticky top-0 z-50 transition-all duration-300 ${
          scrolled ? "bg-background/80 backdrop-blur-xl border-b border-border/20 shadow-sm" : "bg-transparent border-transparent"
        }`}
      >
        <Link href="/" className="z-50 relative shrink-0 transition-transform hover:scale-105">
          <Logo size="md" />
        </Link>
        <div className="flex items-center gap-6">
          <Button onClick={scrollToForm} size="sm" className="rounded-full font-bold text-xs sm:text-sm leading-[32px] px-3 sm:px-4 shadow-lg shadow-primary/20 hover:shadow-primary/40 transition-all">
            Apply Now
          </Button>
        </div>
      </header>

      <main className="flex-1 w-full min-w-0 leading-[32px] [&_h1]:leading-[1.08] [&_h1>span:last-child]:leading-tight [&_h2.font-black]:leading-tight [&_h3.font-black]:leading-tight">
        <Dialog open={isApplicationDialogOpen} onOpenChange={setIsApplicationDialogOpen}>
          <DialogContent className="p-0 overflow-hidden sm:max-w-3xl max-h-[85vh] overflow-y-auto rounded-2xl sm:rounded-[2rem] border-border/50">
            <div className="bg-card/80 backdrop-blur-2xl border border-border/50 rounded-2xl sm:rounded-[2rem] p-5 sm:p-8 md:p-10 shadow-2xl relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-b from-primary/10 via-emerald-500/5 to-transparent opacity-70 -z-10" />
              <div className="absolute top-0 right-0 w-64 h-64 bg-primary/10 blur-[80px] rounded-full pointer-events-none" />

              {isSuccess ? (
                <div className="flex flex-col items-center justify-center py-16 text-center space-y-8">
                  <div className="relative">
                    <div className="absolute inset-0 bg-emerald-500 blur-2xl opacity-20 rounded-full animate-pulse" />
                    <div className="size-24 rounded-full bg-emerald-500/10 border-2 border-emerald-500/20 text-emerald-500 flex items-center justify-center relative z-10 animate-in zoom-in duration-500">
                      <CheckCircle2 className="size-12" />
                    </div>
                  </div>
                  <div>
                    <DialogHeader className="space-y-2">
                      <DialogTitle className="text-2xl sm:text-3xl md:text-4xl font-black font-heading text-foreground text-balance px-2">
                        You're on the list!
                      </DialogTitle>
                      <DialogDescription className="text-base sm:text-lg text-muted-foreground font-medium max-w-lg mx-auto text-pretty leading-[32px] px-2">
                        Thanks for applying. We're reviewing applications and will reach out with next steps soon.
                      </DialogDescription>
                    </DialogHeader>
                  </div>
                </div>
              ) : (
                <div className="relative z-10">
                  <div className="text-center mb-10">
                    <div className="inline-flex items-center justify-center size-16 rounded-2xl bg-primary/10 text-primary mb-6">
                      <ShieldCheck className="size-8" />
                    </div>
                    <DialogHeader className="space-y-2 text-center sm:text-center">
                      <DialogTitle className="text-2xl sm:text-3xl md:text-4xl font-black font-heading text-balance">
                        Pilot Application
                      </DialogTitle>
                      <DialogDescription className="text-sm sm:text-base md:text-lg text-muted-foreground font-medium max-w-xl mx-auto text-pretty leading-[32px]">
                        Complete the form below to secure your chance at joining the exclusive pilot phase.
                      </DialogDescription>
                    </DialogHeader>
                  </div>

                  <form onSubmit={handleSubmit} className="space-y-8">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <Label htmlFor="fullName" className="text-xs font-bold text-muted-foreground uppercase tracking-widest flex items-center gap-2 leading-[32px]">
                          <User className="size-3.5" /> Full Name <span className="text-rose-500">*</span>
                        </Label>
                        <Input
                          id="fullName"
                          name="fullName"
                          required
                          value={formData.fullName}
                          onChange={handleChange}
                          placeholder="John Doe"
                          className="h-14 rounded-2xl border-border/50 bg-background/50 text-base font-medium leading-[32px] px-5 focus:ring-primary/20 focus:border-primary"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="email" className="text-xs font-bold text-muted-foreground uppercase tracking-widest flex items-center gap-2 leading-[32px]">
                          <Mail className="size-3.5" /> Email Address <span className="text-rose-500">*</span>
                        </Label>
                        <Input
                          id="email"
                          name="email"
                          type="email"
                          required
                          value={formData.email}
                          onChange={handleChange}
                          placeholder="john@example.com"
                          className="h-14 rounded-2xl border-border/50 bg-background/50 text-base font-medium leading-[32px] px-5 focus:ring-primary/20 focus:border-primary"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label
                          htmlFor="country"
                          className="text-xs font-bold text-muted-foreground uppercase tracking-widest flex items-center gap-2 leading-[32px]"
                        >
                          <Globe2 className="size-3.5" /> Country <span className="text-rose-500">*</span>
                        </Label>
                        <select
                          id="country"
                          name="country"
                          required
                          value={formData.country}
                          onChange={handleChange}
                          className="flex h-14 w-full rounded-2xl border border-border/50 bg-background/50 px-5 text-base font-medium leading-[32px] text-foreground shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/20 focus-visible:border-primary disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          <option value="">Select country</option>
                          {PILOT_COUNTRY_NAMES.map((c) => (
                            <option key={c} value={c}>
                              {c}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className="space-y-2">
                        <Label className="text-xs font-bold text-muted-foreground uppercase tracking-widest flex items-center gap-2 leading-[32px]">
                          <MonitorSmartphone className="size-3.5" /> Preferred Platform <span className="text-rose-500">*</span>
                        </Label>
                        <Select value={formData.platform} onValueChange={(val) => handleSelectChange('platform', val)} required>
                          <SelectTrigger className="h-14 rounded-2xl border-border/50 bg-background/50 text-base font-medium leading-[32px] px-5 focus:ring-primary/20 focus:border-primary">
                            <SelectValue placeholder="Select Platform" />
                          </SelectTrigger>
                          <SelectContent className="rounded-xl border-border/50 shadow-xl">
                            <SelectItem value="ps5" className="rounded-lg py-3">PlayStation 5</SelectItem>
                            <SelectItem value="xbox" className="rounded-lg py-3">Xbox Series X/S</SelectItem>
                            <SelectItem value="pc" className="rounded-lg py-3">PC</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    <div className="space-y-2">
                      <Label className="text-xs font-bold text-muted-foreground uppercase tracking-widest flex items-center gap-2 leading-[32px]">
                        Preferred Version <span className="text-rose-500">*</span>
                      </Label>
                      <Select
                        value={formData.preferredVersion}
                        onValueChange={(val) => handleSelectChange("preferredVersion", val)}
                        required
                      >
                        <SelectTrigger className="h-14 rounded-2xl border-border/50 bg-background/50 text-base font-medium leading-[32px] px-5 focus:ring-primary/20 focus:border-primary">
                          <SelectValue placeholder="Select version" />
                        </SelectTrigger>
                        <SelectContent className="rounded-xl border-border/50 shadow-xl">
                          <SelectItem value="fc25" className="rounded-lg py-3">FC 25</SelectItem>
                          <SelectItem value="fc26" className="rounded-lg py-3">FC 26</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                      <div className="space-y-2">
                        <Label className="text-xs font-bold text-muted-foreground uppercase tracking-widest flex items-center gap-2 leading-[32px]">
                          <Trophy className="size-3.5" /> EA FC Skill Level <span className="text-rose-500">*</span>
                        </Label>
                        <Select value={formData.skillLevel} onValueChange={(val) => handleSelectChange('skillLevel', val)} required>
                          <SelectTrigger className="h-14 rounded-2xl border-border/50 bg-background/50 text-base font-medium leading-[32px] px-5 focus:ring-primary/20 focus:border-primary">
                            <SelectValue placeholder="Select Skill Level" />
                          </SelectTrigger>
                          <SelectContent className="rounded-xl border-border/50 shadow-xl">
                            <SelectItem value="beginner" className="rounded-lg py-3">Beginner</SelectItem>
                            <SelectItem value="intermediate" className="rounded-lg py-3">Intermediate</SelectItem>
                            <SelectItem value="advanced" className="rounded-lg py-3">Advanced</SelectItem>
                            <SelectItem value="elite" className="rounded-lg py-3">Elite</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2 md:col-span-2">
                        <Label htmlFor="gamertag" className="text-xs font-bold text-muted-foreground uppercase tracking-widest flex items-center gap-2 leading-[32px]">
                          <Gamepad2 className="size-3.5" /> PSN ID / EA ID <span className="text-rose-500">*</span>
                        </Label>
                        <Input
                          id="gamertag"
                          name="gamertag"
                          required
                          value={formData.gamertag}
                          onChange={handleChange}
                          placeholder="Your gaming handle"
                          className="h-14 rounded-2xl border-border/50 bg-background/50 text-base font-medium leading-[32px] px-5 focus:ring-primary/20 focus:border-primary"
                        />
                      </div>
                      <div className="space-y-2 md:col-span-2">
                        <Label htmlFor="excitementNote" className="text-xs font-bold text-muted-foreground uppercase tracking-widest flex items-center gap-2 leading-[32px]">
                          <Star className="size-3.5" /> What excites you about this?{" "}
                          <span className="text-muted-foreground/50 lowercase normal-case text-[10px]">(Optional)</span>
                        </Label>
                        <Textarea
                          id="excitementNote"
                          name="excitementNote"
                          value={formData.excitementNote}
                          onChange={handleChange}
                          placeholder="Share what you're looking forward to..."
                          className="rounded-2xl border-border/50 bg-background/50 text-base font-medium leading-[32px] p-5 focus:ring-primary/20 focus:border-primary min-h-[120px] resize-y"
                        />
                      </div>
                    </div>

                    <div className="flex items-start gap-3 py-4 bg-background/30 p-4 sm:p-5 rounded-2xl border border-border/20 min-w-0">
                      <Checkbox 
                        id="terms" 
                        checked={formData.agreedToTerms}
                        onCheckedChange={handleCheckboxChange}
                        className="mt-1 size-5 shrink-0 rounded-md data-[state=checked]:bg-primary data-[state=checked]:border-primary"
                      />
                      <div className="min-w-0 grid gap-1.5">
                        <label
                          htmlFor="terms"
                          className="text-sm sm:text-base font-medium cursor-pointer text-pretty leading-[32px]"
                        >
                          I agree to the Terms of Service and Privacy Policy
                        </label>
                        <p className="text-xs sm:text-sm text-muted-foreground mt-1 text-pretty leading-[32px]">
                          We respect your privacy. Your data will only be used for platform communication.
                        </p>
                      </div>
                    </div>

                    <Button 
                      type="submit" 
                      disabled={isSubmitting}
                      className="w-full h-14 sm:h-16 rounded-2xl text-sm sm:text-base md:text-lg font-black uppercase tracking-wide leading-[32px] bg-primary hover:bg-primary/90 text-primary-foreground shadow-xl shadow-primary/20 hover:shadow-primary/40 transition-all flex items-center justify-center gap-2 sm:gap-3"
                    >
                      {isSubmitting ? (
                        <div className="size-6 border-4 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
                      ) : (
                        <>
                          Submit Application <ArrowRight className="size-6" />
                        </>
                      )}
                    </Button>
                  </form>
                </div>
              )}
            </div>
          </DialogContent>
        </Dialog>
        {/* 1. Hero Section with specific background image */}
        <section className="relative min-h-[85vh] sm:min-h-[90vh] flex flex-col items-center justify-center text-center px-4 sm:px-6 py-16 sm:py-20 md:py-32">

          <div className="w-full max-w-5xl mx-auto min-w-0 relative z-10 space-y-6 sm:space-y-8 flex flex-col items-center px-1 sm:px-0">
            <h1 className="w-full text-balance text-3xl sm:text-5xl md:text-8xl font-black font-heading tracking-tight leading-[1.08] animate-in fade-in slide-in-from-bottom-6 duration-1000 delay-150">
              <span className="block">Turn Your EA FC Matches Into</span>
              <span className="mt-1 sm:mt-2 block leading-tight text-2xl sm:text-5xl md:text-6xl text-transparent bg-clip-text bg-gradient-to-r from-primary via-emerald-400 to-primary bg-[length:200%_auto] animate-gradient drop-shadow-sm">
                Real Competitions
              </span>
            </h1>
            
            <p className="text-base sm:text-lg md:text-xl lg:text-2xl text-muted-foreground font-medium max-w-3xl w-full leading-[32px] animate-in fade-in slide-in-from-bottom-8 duration-1000 delay-300">
              Join the ultimate structured competitive platform for EA Sports FC. Play in true leagues, face relegation or promotion, and build toward real rewards when competition goes live.
            </p>
            
            <div className="flex w-full max-w-md flex-col sm:max-w-none sm:flex-row items-stretch sm:items-center justify-center gap-4 sm:gap-6 pt-2 sm:pt-4 animate-in fade-in slide-in-from-bottom-10 duration-1000 delay-500">
              <Button 
                onClick={scrollToForm} 
                size="lg" 
                className="h-14 sm:h-16 w-full sm:w-auto px-6 sm:px-10 rounded-full text-sm sm:text-base md:text-lg font-black uppercase tracking-wide leading-[32px] bg-primary hover:bg-primary/90 text-primary-foreground shadow-[0_0_40px_rgba(16,185,129,0.3)] hover:shadow-[0_0_60px_rgba(16,185,129,0.5)] hover:-translate-y-1 transition-all duration-300"
              >
                Apply for Pilot <ArrowRight className="ml-2 size-5 sm:size-6 shrink-0" />
              </Button>
              <div className="flex items-center justify-center gap-3 text-xs sm:text-sm text-muted-foreground font-medium leading-[32px] bg-background/40 backdrop-blur-sm border border-border/50 rounded-full py-2.5 px-4 sm:px-5">
                <span className="flex size-2 shrink-0 rounded-full bg-emerald-500 animate-pulse" />
                <span><span className="text-foreground font-bold">Limited slots</span> available</span>
              </div>
            </div>
          </div>
          
          {/* Scroll down indicator */}
          <div className="absolute bottom-6 sm:bottom-10 left-1/2 z-10 -translate-x-1/2 animate-bounce opacity-50">
            <ChevronDown className="size-8" />
          </div>
        </section>

        {/* 2. What is OneVOne Studios - Infographic Style */}
        <section className="relative px-4 sm:px-6 py-16 sm:py-24 border-y border-border/10 overflow-x-hidden">
          <div className="absolute inset-0 bg-card/20 backdrop-blur-3xl -z-10" />
          <div className="max-w-7xl mx-auto min-w-0">
            <div className="text-center mb-12 sm:mb-20 relative overflow-hidden">
              <div
                aria-hidden
                className="pointer-events-none absolute left-1/2 top-1/2 -z-10 hidden w-[200%] max-w-none -translate-x-1/2 -translate-y-1/2 select-none text-[clamp(3rem,18vw,15rem)] font-black leading-none text-primary/5 tracking-tighter sm:block"
              >
                THE ARENA
              </div>
              <h2 className="text-balance text-2xl sm:text-4xl md:text-5xl lg:text-6xl font-black font-heading mb-4 sm:mb-6 px-1">
                What is OneVOneStudios?
              </h2>
              <p className="text-base sm:text-lg md:text-xl text-muted-foreground max-w-4xl mx-auto text-pretty leading-[32px]">
                oneVoneStudios is a competitive gaming platform built around{" "}
                <strong className="font-semibold text-foreground">EA Sports FC</strong> (PS5, Xbox, PC). It allows
                everyday gamers to participate in structured competitions like leagues, such as leagues with promotion and relegation while competing for real cash rewards. The platform is automated and designed for a seamless, competitive, and
                stream-friendly experience.
              </p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
              {[
                { title: "Structured Competitions", desc: "True league formats with promotion and relegation. No casuals allowed.", icon: Trophy, color: "text-amber-500", bg: "bg-amber-500/10", border: "group-hover:border-amber-500/50" },
                { title: "Real Cash Rewards", desc: "Compete for cash prizes and exclusive rewards based purely on your skill.", icon: Star, color: "text-emerald-500", bg: "bg-emerald-500/10", border: "group-hover:border-emerald-500/50" },
                { title: "100% Automated", desc: "API integrations handle stats, score reporting, and matchmaking seamlessly.", icon: Zap, color: "text-blue-500", bg: "bg-blue-500/10", border: "group-hover:border-blue-500/50" },
                { title: "Cross-Platform", desc: "Full support for PS5, Xbox Series X/S, and PC players. Play anywhere.", icon: MonitorSmartphone, color: "text-purple-500", bg: "bg-purple-500/10", border: "group-hover:border-purple-500/50" }
              ].map((feature, i) => (
                <div key={i} className={`group p-5 sm:p-8 rounded-2xl sm:rounded-[2rem] bg-background/50 backdrop-blur-xl border border-border/50 flex flex-col gap-4 sm:gap-6 hover:shadow-2xl hover:-translate-y-2 transition-all duration-300 relative overflow-hidden ${feature.border}`}>
                  <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:opacity-10 group-hover:scale-110 transition-all duration-500">
                    <feature.icon className={`w-32 h-32 ${feature.color}`} />
                  </div>
                  <div className={`size-14 rounded-2xl ${feature.bg} ${feature.color} flex items-center justify-center shrink-0`}>
                    <feature.icon className="size-7" />
                  </div>
                  <div className="relative z-10">
                    <h3 className="font-bold text-lg sm:text-xl md:text-2xl font-heading mb-2 sm:mb-3 text-balance leading-[32px]">{feature.title}</h3>
                    <p className="text-sm sm:text-base text-muted-foreground leading-[32px] text-pretty">{feature.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 6. Form (now in dialog) */}
        <section id="application-form" className="px-4 sm:px-6 py-16 sm:py-24 md:py-32 max-w-4xl mx-auto relative scroll-mt-20 min-w-0">
          <div className="absolute inset-0 bg-gradient-to-b from-primary/10 via-emerald-500/5 to-transparent rounded-[2rem] sm:rounded-[3rem] blur-3xl opacity-50 -z-10" />
          <div className="bg-card/60 backdrop-blur-2xl border border-border/50 rounded-2xl sm:rounded-[3rem] p-6 sm:p-10 shadow-2xl relative overflow-hidden text-center">
            <div className="absolute top-0 right-0 w-64 h-64 bg-primary/10 blur-[80px] rounded-full pointer-events-none" />
            <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-black font-heading mb-3 sm:mb-4 text-balance">
              Pilot Application
            </h2>
            <p className="text-sm sm:text-base md:text-lg text-muted-foreground font-medium max-w-xl mx-auto text-pretty leading-[32px]">
              Ready to join the pilot? Open the application and submit in under 2 minutes.
            </p>
            <div className="pt-8 flex justify-center">
              <Button
                type="button"
                onClick={() => setIsApplicationDialogOpen(true)}
                className="h-14 sm:h-16 px-8 sm:px-12 rounded-full text-sm sm:text-base md:text-lg font-black uppercase tracking-wide leading-[32px] bg-primary hover:bg-primary/90 text-primary-foreground shadow-xl shadow-primary/20 hover:shadow-primary/40 transition-all"
              >
                Open Application <ArrowRight className="ml-2 size-5 sm:size-6 shrink-0" />
              </Button>
            </div>
          </div>
        </section>

        {/* 8. FAQ Section */}
        <section className="px-4 sm:px-6 py-16 sm:py-24 bg-card/20 border-t border-border/10">
          <div className="max-w-4xl mx-auto min-w-0">
            <div className="text-center mb-10 sm:mb-16">
              <h2 className="text-balance text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-black font-heading mb-3 sm:mb-4 px-1">Frequently Asked Questions</h2>
              <p className="text-sm sm:text-base md:text-lg text-muted-foreground text-pretty max-w-xl mx-auto px-2 leading-[32px]">Everything you need to know about the pilot program.</p>
            </div>
            <Accordion type="single" collapsible className="w-full min-w-0 space-y-3 sm:space-y-4">
              <AccordionItem value="item-1" className="bg-background border border-border/50 rounded-xl sm:rounded-2xl px-4 sm:px-6 md:px-8 shadow-sm hover:shadow-md transition-shadow data-[state=open]:border-primary/50">
                <AccordionTrigger className="text-left text-sm sm:text-base md:text-lg font-bold leading-[32px] hover:no-underline py-5 sm:py-6 [&>svg]:shrink-0">Is this free to join?</AccordionTrigger>
                <AccordionContent className="text-muted-foreground text-sm sm:text-base md:text-lg leading-[32px] pb-5 sm:pb-6 text-pretty">
                  Yes, applying for and participating in the pilot phase is completely free. We want your feedback to make the platform perfect before our public launch.
                </AccordionContent>
              </AccordionItem>
              <AccordionItem value="item-2" className="bg-background border border-border/50 rounded-xl sm:rounded-2xl px-4 sm:px-6 md:px-8 shadow-sm hover:shadow-md transition-shadow data-[state=open]:border-primary/50">
                <AccordionTrigger className="text-left text-sm sm:text-base md:text-lg font-bold leading-[32px] hover:no-underline py-5 sm:py-6 [&>svg]:shrink-0">How do rewards work?</AccordionTrigger>
                <AccordionContent className="text-muted-foreground text-sm sm:text-base md:text-lg leading-[32px] pb-5 sm:pb-6 text-pretty">
                  There are no cash prizes and no prizes to be won during the pilot phase; the pilot is for testing and feedback. After public launch, players will be able to earn rewards based on their placement in leagues and special competitions, with prizes distributed securely to your platform wallet when those programs are live.
                </AccordionContent>
              </AccordionItem>
              <AccordionItem value="item-3" className="bg-background border border-border/50 rounded-xl sm:rounded-2xl px-4 sm:px-6 md:px-8 shadow-sm hover:shadow-md transition-shadow data-[state=open]:border-primary/50">
                <AccordionTrigger className="text-left text-sm sm:text-base md:text-lg font-bold leading-[32px] hover:no-underline py-5 sm:py-6 [&>svg]:shrink-0">What games are supported?</AccordionTrigger>
                <AccordionContent className="text-muted-foreground text-sm sm:text-base md:text-lg leading-[32px] pb-5 sm:pb-6 text-pretty">
                  Currently, we exclusively support EA Sports FC across PS5, Xbox Series X/S, and PC platforms.
                </AccordionContent>
              </AccordionItem>
              <AccordionItem value="item-4" className="bg-background border border-border/50 rounded-xl sm:rounded-2xl px-4 sm:px-6 md:px-8 shadow-sm hover:shadow-md transition-shadow data-[state=open]:border-primary/50">
                <AccordionTrigger className="text-left text-sm sm:text-base md:text-lg font-bold leading-[32px] hover:no-underline py-5 sm:py-6 [&>svg]:shrink-0">How will I know if I'm selected?</AccordionTrigger>
                <AccordionContent className="text-muted-foreground text-sm sm:text-base md:text-lg leading-[32px] pb-5 sm:pb-6 text-pretty">
                  We will review applications and email the selected participants with next steps, including how to set up your account and join the exclusive founder Discord channels.
                </AccordionContent>
              </AccordionItem>
            </Accordion>
          </div>
        </section>
      </main>
    </div>
  );
}

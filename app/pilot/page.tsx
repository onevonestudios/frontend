"use client";

import { useState } from "react";
import { PILOT_COUNTRY_NAMES } from "@/lib/pilot-country-names";
import Link from "next/link";
import { EarlyAccess } from "@/components/landing/EarlyAccess";
import {
  Trophy,
  ArrowRight,
  CheckCircle2,
  User,
  Mail,
  Gamepad2,
  ShieldCheck,
  MonitorSmartphone,
  Star,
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

  const openApplication = () => setIsApplicationDialogOpen(true);

  return (
    <div className="min-h-screen bg-white font-display text-[#101d30] selection:bg-primary/20">
      <header className="sticky top-0 z-40 flex h-20 items-center justify-between gap-3 border-b border-slate-100 bg-white/95 px-[5%]">
        <Link href="/" className="min-w-0">
          <Logo size="sm" className="[&_img]:max-w-[36vw] lg:[&_img]:max-w-[15vw]" />
        </Link>
        <Button onClick={openApplication} className="rounded-full px-5 font-bold text-[#101d30]">Apply now</Button>
      </header>

      <main className="mx-auto w-[90%] max-w-7xl">
        <Dialog open={isApplicationDialogOpen} onOpenChange={setIsApplicationDialogOpen}>
          <DialogContent className="max-h-[90dvh] w-[94vw] overflow-y-auto rounded-3xl bg-white p-0 text-[#101d30] sm:max-w-3xl sm:rounded-3xl">
            <div className="p-5 sm:p-9">
              {isSuccess ? (
                <div className="flex flex-col items-center justify-center py-16 text-center space-y-8">
                  <CheckCircle2 className="size-16 text-emerald-700" />
                  <div>
                    <DialogHeader className="space-y-2">
                      <DialogTitle className="text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-[-.055em] text-foreground text-balance px-2">
                        You’re on the list!
                      </DialogTitle>
                      <DialogDescription className="text-base sm:text-lg text-muted-foreground font-medium max-w-lg mx-auto text-pretty leading-relaxed px-2">
                        Thanks for applying. We’re reviewing applications and will reach out with next steps soon.
                      </DialogDescription>
                    </DialogHeader>
                  </div>
                </div>
              ) : (
                <div className="relative z-10">
                  <div className="text-center mb-10">
                    <div className="inline-flex items-center justify-center size-16 rounded-2xl bg-[#c4f7eb] text-[#101d30] mb-6">
                      <ShieldCheck className="size-8" />
                    </div>
                    <DialogHeader className="space-y-2 text-center sm:text-center">
                      <DialogTitle className="text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-[-.055em] text-balance">
                        Pilot application<span className="text-primary">.</span>
                      </DialogTitle>
                      <DialogDescription className="text-sm sm:text-base md:text-lg text-muted-foreground font-medium max-w-xl mx-auto text-pretty leading-relaxed">
                        Tell us where and how you play. All fields are required unless marked optional.
                      </DialogDescription>
                    </DialogHeader>
                  </div>

                  <form onSubmit={handleSubmit} className="space-y-8">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <Label htmlFor="fullName" className="text-xs font-bold text-muted-foreground uppercase tracking-widest flex items-center gap-2 leading-relaxed">
                          <User className="size-3.5" /> Full Name <span className="text-rose-500">*</span>
                        </Label>
                        <Input
                          id="fullName"
                          name="fullName"
                          required
                          value={formData.fullName}
                          onChange={handleChange}
                          placeholder="John Doe"
                          className="h-12 rounded-xl border-slate-200 bg-white text-base font-medium leading-relaxed px-5 focus:ring-primary/20 focus:border-primary"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="email" className="text-xs font-bold text-muted-foreground uppercase tracking-widest flex items-center gap-2 leading-relaxed">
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
                          className="h-12 rounded-xl border-slate-200 bg-white text-base font-medium leading-relaxed px-5 focus:ring-primary/20 focus:border-primary"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label
                          htmlFor="country"
                          className="text-xs font-bold text-muted-foreground uppercase tracking-widest flex items-center gap-2 leading-relaxed"
                        >
                          <Globe2 className="size-3.5" /> Country <span className="text-rose-500">*</span>
                        </Label>
                        <select
                          id="country"
                          name="country"
                          required
                          value={formData.country}
                          onChange={handleChange}
                          className="flex h-14 w-full rounded-2xl border border-slate-200 bg-white px-5 text-base font-medium leading-relaxed text-foreground shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/20 focus-visible:border-primary disabled:cursor-not-allowed disabled:opacity-50"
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
                        <Label htmlFor="platform" className="text-xs font-bold text-muted-foreground uppercase tracking-widest flex items-center gap-2 leading-relaxed">
                          <MonitorSmartphone className="size-3.5" /> Preferred Platform <span className="text-rose-500">*</span>
                        </Label>
                        <Select value={formData.platform} onValueChange={(val) => handleSelectChange('platform', val)} required>
                          <SelectTrigger id="platform" className="h-12 rounded-xl border-slate-200 bg-white text-base font-medium leading-relaxed px-5 focus:ring-primary/20 focus:border-primary">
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
                      <Label htmlFor="preferredVersion" className="text-xs font-bold text-muted-foreground uppercase tracking-widest flex items-center gap-2 leading-relaxed">
                        Preferred Version <span className="text-rose-500">*</span>
                      </Label>
                      <Select
                        value={formData.preferredVersion}
                        onValueChange={(val) => handleSelectChange("preferredVersion", val)}
                        required
                      >
                        <SelectTrigger id="preferredVersion" className="h-12 rounded-xl border-slate-200 bg-white text-base font-medium leading-relaxed px-5 focus:ring-primary/20 focus:border-primary">
                          <SelectValue placeholder="Select version" />
                        </SelectTrigger>
                        <SelectContent className="rounded-xl border-border/50 shadow-xl">
                          <SelectItem value="fc25" className="rounded-lg py-3">FC 25</SelectItem>
                          <SelectItem value="fc26" className="rounded-lg py-3">FC 26</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                      <div className="space-y-2">
                        <Label htmlFor="skillLevel" className="text-xs font-bold text-muted-foreground uppercase tracking-widest flex items-center gap-2 leading-relaxed">
                          <Trophy className="size-3.5" /> EA FC Skill Level <span className="text-rose-500">*</span>
                        </Label>
                        <Select value={formData.skillLevel} onValueChange={(val) => handleSelectChange('skillLevel', val)} required>
                          <SelectTrigger id="skillLevel" className="h-12 rounded-xl border-slate-200 bg-white text-base font-medium leading-relaxed px-5 focus:ring-primary/20 focus:border-primary">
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
                        <Label htmlFor="gamertag" className="text-xs font-bold text-muted-foreground uppercase tracking-widest flex items-center gap-2 leading-relaxed">
                          <Gamepad2 className="size-3.5" /> PSN ID / EA ID <span className="text-rose-500">*</span>
                        </Label>
                        <Input
                          id="gamertag"
                          name="gamertag"
                          required
                          value={formData.gamertag}
                          onChange={handleChange}
                          placeholder="Your gaming handle"
                          className="h-12 rounded-xl border-slate-200 bg-white text-base font-medium leading-relaxed px-5 focus:ring-primary/20 focus:border-primary"
                        />
                      </div>
                      <div className="space-y-2 md:col-span-2">
                        <Label htmlFor="excitementNote" className="text-xs font-bold text-muted-foreground uppercase tracking-widest flex items-center gap-2 leading-relaxed">
                          <Star className="size-3.5" /> What excites you about this?{" "}
                          <span className="text-slate-600 normal-case text-[10px]">(Optional)</span>
                        </Label>
                        <Textarea
                          id="excitementNote"
                          name="excitementNote"
                          value={formData.excitementNote}
                          onChange={handleChange}
                          placeholder="Share what you're looking forward to..."
                          className="rounded-2xl border-slate-200 bg-white text-base font-medium leading-relaxed p-5 focus:ring-primary/20 focus:border-primary min-h-[120px] resize-y"
                        />
                      </div>
                    </div>

                    <div className="flex items-start gap-3 py-4 bg-[#f2efff] p-4 sm:p-5 rounded-2xl border border-border/20 min-w-0">
                      <Checkbox
                        id="terms"
                        checked={formData.agreedToTerms}
                        onCheckedChange={handleCheckboxChange}
                        className="mt-1 size-5 shrink-0 rounded-md data-[state=checked]:bg-primary data-[state=checked]:border-primary"
                      />
                      <div className="min-w-0 grid gap-1.5">
                        <label
                          htmlFor="terms"
                          className="text-sm sm:text-base font-medium cursor-pointer text-pretty leading-relaxed"
                        >
                          I agree to the Terms of Service and Privacy Policy
                        </label>
                        <p className="text-xs sm:text-sm text-muted-foreground mt-1 text-pretty leading-relaxed">
                          We respect your privacy. Your data will only be used for platform communication.
                        </p>
                      </div>
                    </div>

                    <Button
                      type="submit"
                      disabled={isSubmitting}
                      className="h-12 w-full rounded-full font-bold text-[#101d30]"
                    >
                      {isSubmitting ? (
                        <div role="status" aria-label="Submitting application" className="size-6 border-4 border-slate-900/30 border-t-slate-900 rounded-full animate-spin" />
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
        <EarlyAccess pilot>
          <p className="text-sm leading-relaxed">Share your player details. We’ll email selected players with the next steps.</p>
          <Button onClick={openApplication} className="h-12 w-full rounded-full bg-[#101d30] font-bold text-white hover:bg-slate-700">
            Apply for pilot <ArrowRight size={18} />
          </Button>
        </EarlyAccess>
        <section className="grid gap-6 py-16 lg:grid-cols-[1fr_1.4fr]">
          <h2 className="text-4xl font-extrabold tracking-[-.065em] sm:text-5xl">
            Pilot FAQ<span className="text-primary">.</span>
          </h2>
            <Accordion type="single" collapsible className="w-full min-w-0 space-y-3 sm:space-y-4">
              <AccordionItem value="item-1" className="rounded-2xl border border-slate-200 px-5 data-[state=open]:bg-[#f4f1ff]">
                <AccordionTrigger className="text-left text-sm sm:text-base md:text-lg font-bold leading-relaxed hover:no-underline py-5 sm:py-6 [&>svg]:shrink-0">Is this free to join?</AccordionTrigger>
                <AccordionContent className="text-muted-foreground text-sm sm:text-base md:text-lg leading-relaxed pb-5 sm:pb-6 text-pretty">
                  Yes, applying for and participating in the pilot phase is completely free. We want your feedback to make the platform perfect before our public launch.
                </AccordionContent>
              </AccordionItem>
              <AccordionItem value="item-2" className="rounded-2xl border border-slate-200 px-5 data-[state=open]:bg-[#f4f1ff]">
                <AccordionTrigger className="text-left text-sm sm:text-base md:text-lg font-bold leading-relaxed hover:no-underline py-5 sm:py-6 [&>svg]:shrink-0">How do rewards work?</AccordionTrigger>
                <AccordionContent className="text-muted-foreground text-sm sm:text-base md:text-lg leading-relaxed pb-5 sm:pb-6 text-pretty">
                  There are no cash prizes and no prizes to be won during the pilot phase; the pilot is for testing and feedback. After public launch, players will be able to earn rewards based on their placement in leagues and special competitions, with prizes distributed securely to your platform wallet when those programs are live.
                </AccordionContent>
              </AccordionItem>
              <AccordionItem value="item-3" className="rounded-2xl border border-slate-200 px-5 data-[state=open]:bg-[#f4f1ff]">
                <AccordionTrigger className="text-left text-sm sm:text-base md:text-lg font-bold leading-relaxed hover:no-underline py-5 sm:py-6 [&>svg]:shrink-0">What games are supported?</AccordionTrigger>
                <AccordionContent className="text-muted-foreground text-sm sm:text-base md:text-lg leading-relaxed pb-5 sm:pb-6 text-pretty">
                  Currently, we exclusively support EA Sports FC across PS5, Xbox Series X/S, and PC platforms.
                </AccordionContent>
              </AccordionItem>
              <AccordionItem value="item-4" className="rounded-2xl border border-slate-200 px-5 data-[state=open]:bg-[#f4f1ff]">
                <AccordionTrigger className="text-left text-sm sm:text-base md:text-lg font-bold leading-relaxed hover:no-underline py-5 sm:py-6 [&>svg]:shrink-0">How will I know if I’m selected?</AccordionTrigger>
                <AccordionContent className="text-muted-foreground text-sm sm:text-base md:text-lg leading-relaxed pb-5 sm:pb-6 text-pretty">
                  We will review applications and email the selected participants with next steps, including how to set up your account and join our discord channels.
                </AccordionContent>
              </AccordionItem>
            </Accordion>
        </section>
        <section id="application-form" className="mb-16 flex flex-wrap items-center justify-between gap-5 rounded-3xl bg-[#e8e2ff] p-7">
          <h2 className="text-2xl font-bold tracking-tight">Ready to play?</h2>
          <Button onClick={openApplication} className="h-12 rounded-full px-6 font-bold text-[#101d30]">
            Open application <ArrowRight size={18} />
          </Button>
        </section>
      </main>
    </div>
  );
}

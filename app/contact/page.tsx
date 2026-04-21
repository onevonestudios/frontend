"use client";

import { useState } from "react";
import Link from "next/link";
import { 
  MessageSquare, 
  Briefcase, 
  Send, 
  ArrowRight, 
  CheckCircle2,
  Gamepad2,
  Globe2,
  Twitter,
  MapPin,
  Loader2
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "sonner";
import { EXTERNAL_LINKS } from "@/lib/constants";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export default function ContactPage() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.message) {
      toast.error("Please fill in all required fields.");
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch("/api/v1/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          name: formData.name.trim(),
          email: formData.email.trim(),
          subject: formData.subject.trim() || undefined,
          message: formData.message.trim(),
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
      toast.success(json?.message || "Message sent successfully! We'll get back to you soon.");

      setTimeout(() => {
        setIsSuccess(false);
        setFormData({ name: "", email: "", subject: "", message: "" });
      }, 3000);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground font-display selection:bg-primary/20 flex flex-col relative overflow-x-hidden">
      <Navbar />
      
      {/* Background Effects */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px]" />
        <div className="absolute left-0 right-0 top-0 -z-10 m-auto h-[310px] w-[310px] rounded-full bg-primary opacity-20 blur-[100px]" />
        <div className="absolute bottom-0 right-0 -z-10 m-auto h-[310px] w-[310px] rounded-full bg-emerald-500 opacity-10 blur-[100px]" />
      </div>

      <main className="flex-1 relative z-10 pt-24 pb-16 md:pt-32 md:pb-24">
        <div className="max-w-7xl mx-auto px-6">
          
          {/* Hero Section */}
          <div className="text-center max-w-3xl mx-auto mb-16 md:mb-24 space-y-6 animate-in fade-in slide-in-from-bottom-8 duration-1000">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-sm font-bold uppercase tracking-widest mb-4">
              <MessageSquare className="size-4" />
              <span>Contact Us</span>
            </div>
            <h1 className="text-3xl md:text-5xl lg:text-6xl font-black font-heading tracking-tight text-balance">
              Let&apos;s build the <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-emerald-400">future of esports</span> together.
            </h1>
            <p className="text-lg md:text-xl text-muted-foreground font-medium leading-relaxed max-w-2xl mx-auto">
              Whether you have a question about a match, want to partner with us, or just want to drop some feedback, we&apos;re all ears.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-start">
            
            {/* Left Column: Contact Methods */}
            <div className="lg:col-span-5 space-y-6 animate-in fade-in slide-in-from-left-8 duration-1000 delay-200">
              <h2 className="text-2xl font-black font-heading tracking-tight mb-6">How can we help?</h2>
              
              <Card className="border-border/50 bg-background/50 backdrop-blur-sm hover:border-primary/50 transition-colors group">
                <CardContent className="p-6 flex items-start gap-4">
                  <div className="p-3 rounded-xl bg-primary/10 text-primary group-hover:bg-primary group-hover:text-white transition-colors">
                    <Gamepad2 className="size-6" />
                  </div>
                  <div>
                    <h3 className="font-bold text-lg mb-1">Player Support</h3>
                    <p className="text-sm text-muted-foreground mb-3 leading-relaxed">
                      Need help with a match, dispute, or your account? Our support team is available 24/7.
                    </p>
                    <Link href="/support" className="text-sm font-bold text-primary flex items-center gap-1 hover:gap-2 transition-all">
                      Visit Support Center <ArrowRight className="size-4" />
                    </Link>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-border/50 bg-background/50 backdrop-blur-sm hover:border-primary/50 transition-colors group">
                <CardContent className="p-6 flex items-start gap-4">
                  <div className="p-3 rounded-xl bg-emerald-500/10 text-emerald-600 group-hover:bg-emerald-500 group-hover:text-white transition-colors">
                    <Briefcase className="size-6" />
                  </div>
                  <div>
                    <h3 className="font-bold text-lg mb-1">Business & Partnerships</h3>
                    <p className="text-sm text-muted-foreground mb-3 leading-relaxed">
                      Interested in sponsoring a tournament or partnering with oneVoneStudios?
                    </p>
                    <a href="mailto:partnerships@onevonestudios.com" className="text-sm font-bold text-emerald-600 flex items-center gap-1 hover:gap-2 transition-all">
                      referee@onevonestudios.com <ArrowRight className="size-4" />
                    </a>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-border/50 bg-background/50 backdrop-blur-sm hover:border-primary/50 transition-colors group">
                <CardContent className="p-6 flex items-start gap-4">
                  <div className="p-3 rounded-xl bg-blue-500/10 text-blue-600 group-hover:bg-blue-500 group-hover:text-white transition-colors">
                    <Globe2 className="size-6" />
                  </div>
                  <div>
                    <h3 className="font-bold text-lg mb-1">Community</h3>
                    <p className="text-sm text-muted-foreground mb-3 leading-relaxed">
                      Join our Discord server to chat with other players, find scrims, and get instant updates.
                    </p>
                    <div className="flex items-center gap-4">
                      <a href={EXTERNAL_LINKS.x} target="_blank" rel="noopener noreferrer" className="text-sm font-bold text-blue-600 flex items-center gap-1 hover:opacity-80 transition-opacity">
                        <Twitter className="size-4" /> Twitter
                      </a>
                    </div>
                  </div>
                </CardContent>
              </Card>
              
              <div className="pt-6 px-2 flex items-start gap-3 text-muted-foreground">
                <MapPin className="size-5 shrink-0 mt-0.5" />
                <p className="text-sm font-medium leading-relaxed">
                  oneVoneStudios HQ<br />
                  Delaware, United States<br />
                </p>
              </div>
            </div>

            {/* Right Column: Contact Form */}
            <div className="lg:col-span-7 animate-in fade-in slide-in-from-right-8 duration-1000 delay-300">
              <div className="relative group">
                <div className="absolute -inset-1 bg-gradient-to-b from-primary/20 to-primary/5 rounded-[2rem] blur-xl opacity-50 group-hover:opacity-75 transition duration-1000" />
                <Card className="relative border-border/50 bg-background/80 backdrop-blur-xl shadow-2xl rounded-[2rem] overflow-hidden">
                  <CardHeader className="pb-4 pt-8 px-8 border-b border-border/50 bg-muted/10">
                    <CardTitle className="text-2xl font-black font-heading tracking-tight">Send us a message</CardTitle>
                  </CardHeader>
                  <CardContent className="p-8">
                    {isSuccess ? (
                      <div className="flex flex-col items-center justify-center py-16 text-center space-y-4 animate-in zoom-in-95 duration-500">
                        <div className="size-20 rounded-full bg-emerald-500/10 flex items-center justify-center mb-2">
                          <CheckCircle2 className="size-10 text-emerald-500" />
                        </div>
                        <h3 className="text-2xl font-black font-heading">Message Sent!</h3>
                        <p className="text-muted-foreground font-medium max-w-sm">
                          Thanks for reaching out. We&apos;ve received your message and will get back to you as soon as possible.
                        </p>
                      </div>
                    ) : (
                      <form onSubmit={handleSubmit} className="space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          <div className="space-y-2">
                            <Label htmlFor="name" className="text-xs font-bold text-muted-foreground uppercase tracking-widest">
                              Your Name <span className="text-rose-500">*</span>
                            </Label>
                            <Input
                              id="name"
                              name="name"
                              required
                              value={formData.name}
                              onChange={handleChange}
                              placeholder="John Doe"
                              className="h-12 rounded-xl border-border/50 bg-background/50 focus:ring-primary/20 focus:border-primary transition-all"
                            />
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="email" className="text-xs font-bold text-muted-foreground uppercase tracking-widest">
                              Email Address <span className="text-rose-500">*</span>
                            </Label>
                            <Input
                              id="email"
                              name="email"
                              type="email"
                              required
                              value={formData.email}
                              onChange={handleChange}
                              placeholder="john@example.com"
                              className="h-12 rounded-xl border-border/50 bg-background/50 focus:ring-primary/20 focus:border-primary transition-all"
                            />
                          </div>
                        </div>
                        
                        <div className="space-y-2">
                          <Label htmlFor="subject" className="text-xs font-bold text-muted-foreground uppercase tracking-widest">
                            Subject
                          </Label>
                          <Input
                            id="subject"
                            name="subject"
                            value={formData.subject}
                            onChange={handleChange}
                            placeholder="How can we help you?"
                            className="h-12 rounded-xl border-border/50 bg-background/50 focus:ring-primary/20 focus:border-primary transition-all"
                          />
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="message" className="text-xs font-bold text-muted-foreground uppercase tracking-widest">
                            Message <span className="text-rose-500">*</span>
                          </Label>
                          <Textarea
                            id="message"
                            name="message"
                            required
                            value={formData.message}
                            onChange={handleChange}
                            placeholder="Tell us more about your inquiry..."
                            className="min-h-[160px] rounded-xl border-border/50 bg-background/50 focus:ring-primary/20 focus:border-primary transition-all resize-y p-4"
                          />
                        </div>

                        <Button 
                          type="submit" 
                          disabled={isSubmitting}
                          className="w-full h-14 rounded-xl text-base font-black uppercase tracking-widest bg-primary hover:bg-primary/90 text-primary-foreground shadow-xl shadow-primary/20 hover:shadow-primary/40 hover:-translate-y-0.5 transition-all flex items-center justify-center gap-2"
                        >
                          {isSubmitting ? (
                            <Loader2 className="size-5 animate-spin" />
                          ) : (
                            <>
                              Send Message <Send className="size-5 ml-1" />
                            </>
                          )}
                        </Button>
                      </form>
                    )}
                  </CardContent>
                </Card>
              </div>
            </div>

          </div>
        </div>
      </main>
      
      <Footer />
    </div>
  );
}

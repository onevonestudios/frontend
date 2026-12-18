"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, CheckCircle2, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { EXTERNAL_LINKS } from "@/lib/constants";
import PublicPage from "@/components/landing/PublicPage";
import s from "@/components/landing/publicPage.module.css";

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
    } catch {
      toast.error("Could not send your message. Check your connection and try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <PublicPage page="contact" intro="Send us feedback, ask about a partnership or get help with a match.">
      <div className={s.split}>
        <aside className="order-last min-[801px]:order-first">
          <h2 className={s.heading}>Direct links</h2>
          <Link className={s.channel} href="/support">
            <span>Player support<small>Match disputes and account help</small></span><ArrowUpRight size={18} />
          </Link>
          <a className={s.channel} href="mailto:partnerships@onevonestudios.com">
            <span>Partnerships<small>partnerships@onevonestudios.com</small></span><ArrowUpRight size={18} />
          </a>
          <a className={s.channel} href={EXTERNAL_LINKS.x} target="_blank" rel="noopener noreferrer">
            <span>Follow us on X<small>League news and announcements</small></span><ArrowUpRight size={18} />
          </a>
          <p className="mt-7 text-sm text-slate-500">oneVone Studios HQ<br />Delaware, United States</p>
        </aside>
        {isSuccess ? (
          <div role="status" className={s.empty}>
            <CheckCircle2 className="text-primary" size={42} />
            <h2 className={s.heading}>Message sent</h2>
            <p>Thanks for reaching out. We’ll reply by email.</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className={s.form} aria-label="Contact the team">
            <h2 className={s.heading}>Send a message</h2>
            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <Label htmlFor="name">Your name</Label>
                <Input id="name" name="name" autoComplete="name" required value={formData.name} onChange={handleChange} />
              </div>
              <div>
                <Label htmlFor="email">Email address</Label>
                <Input id="email" name="email" type="email" autoComplete="email" required value={formData.email} onChange={handleChange} />
              </div>
            </div>
            <div>
              <Label htmlFor="subject">Subject <span className="font-normal text-slate-500">(optional)</span></Label>
              <Input id="subject" name="subject" value={formData.subject} onChange={handleChange} />
            </div>
            <div>
              <Label htmlFor="message">Message</Label>
              <Textarea id="message" name="message" required value={formData.message} onChange={handleChange} placeholder="How can we help?" />
            </div>
            <Button type="submit" disabled={isSubmitting} className="h-12 rounded-full px-7 font-bold text-slate-950 sm:justify-self-start">
              {isSubmitting ? <>Sending… <Loader2 className="animate-spin" /></> : <>Send message <ArrowUpRight /></>}
            </Button>
          </form>
        )}
      </div>
    </PublicPage>
  );
}

"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { Logo } from "@/components/brand";
import { NAV_LINKS } from "@/lib/constants/navigation";
import { getMemoryAccessToken } from "@/lib/auth/accessTokenMemory";

function subscribe(onChange: () => void) {
  window.addEventListener("auth-token-set", onChange);
  return () => window.removeEventListener("auth-token-set", onChange);
}

export default function LandingNav() {
  const signedIn = useSyncExternalStore(subscribe, () => !!getMemoryAccessToken(), () => false);
  const [open, setOpen] = useState(false);
  const nav = useRef<HTMLElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    function dismiss(event: PointerEvent) {
      if (!nav.current?.contains(event.target as Node)) setOpen(false);
    }
    document.addEventListener("pointerdown", dismiss);
    return () => document.removeEventListener("pointerdown", dismiss);
  }, [open]);

  return (
    <nav ref={nav} aria-label="Main"
      className="sticky top-0 z-50 border-b border-foreground/[.06] bg-white/95 backdrop-blur-md"
      onBlur={event => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
      onKeyDown={event => {
        if (event.key === "Escape" && open) {
          setOpen(false);
          toggle.current?.focus();
        }
      }}>
      <div className="flex h-[79px] items-center justify-between gap-2 px-[6%] lg:px-[5%]">
        <Link href="/" className="min-w-0" onClick={() => setOpen(false)}>
          <Logo size="sm" className="[&_img]:max-w-[36vw] lg:[&_img]:max-w-[15vw]" />
        </Link>
        <button ref={toggle} type="button" aria-controls="landing-links" aria-expanded={open}
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpen(value => !value)}
          className="order-last grid size-11 shrink-0 place-items-center rounded-full bg-secondary lg:hidden">
          {open ? <X size={20} /> : <Menu size={20} />}
        </button>
        <div id="landing-links"
          className={`${open ? "flex" : "hidden"} absolute inset-x-0 top-full max-h-[calc(100dvh-80px)] flex-col overflow-auto bg-white px-[6%] pb-5 shadow-xl lg:static lg:flex lg:max-h-none lg:flex-row lg:items-center lg:gap-4 lg:overflow-visible lg:bg-transparent lg:p-0 lg:shadow-none xl:gap-8`}>
          {NAV_LINKS.map(({ href, label }) => (
            <Link key={href} href={href} onClick={() => setOpen(false)}
              className="group flex items-center justify-between border-b border-foreground/10 py-3 text-xl font-bold tracking-tight lg:justify-start lg:gap-1.5 lg:border-none lg:text-[13px] lg:font-semibold xl:text-sm">
              <span aria-hidden="true" className="hidden size-1.5 rounded-full bg-primary opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 lg:block" />
              {label}
              <ArrowUpRight className="text-primary lg:hidden" size={18} />
            </Link>
          ))}
          <Link href={signedIn ? "/profile" : "/signin"} className="py-4 font-semibold lg:hidden">
            {signedIn ? "Account" : "Sign in"}
          </Link>
        </div>
        <div className="ml-auto flex shrink-0 items-center gap-5 text-sm font-semibold tracking-tight lg:ml-0">
          <Link href={signedIn ? "/profile" : "/signin"} className="hidden py-3 hover:underline hover:underline-offset-4 lg:block">
            {signedIn ? "Account" : "Sign in"}
          </Link>
          <Link href={signedIn ? "/dashboard" : "/signup"} onClick={() => setOpen(false)}
            className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-primary px-3 text-xs font-bold transition-colors hover:bg-foreground hover:text-white sm:gap-3 sm:px-5 sm:text-sm">
            {signedIn ? "Dashboard" : "Play now"} <ArrowUpRight size={16} />
          </Link>
        </div>
      </div>
    </nav>
  );
}

import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowUpRight, Loader2 } from "lucide-react";
import { Logo } from "@/components/brand";
import { SocialAuthButtons } from "./SocialAuthButtons";
import s from "./playerAccess.module.css";

const screens = {
  signin: {
    label: "Player sign in", title: "Welcome back", prompt: "New to oneVone?",
    action: "Sign in", pending: "Signing in…", kit: "Home kit", color: "--primary",
  },
  signup: {
    label: "Player registration", title: "Create account", prompt: "Already a player?",
    action: "Create account", pending: "Creating account…", kit: "Away kit", color: "--accent-purple",
  },
  recovery: {
    label: "Account recovery", title: "Forgot password", prompt: "Remember your password?",
    action: "Send reset link", pending: "Sending link…", kit: "Third kit", color: "--accent-coral",
  },
};

type Mode = keyof typeof screens;

function PlayerKit({ mode }: { mode: Mode }) {
  const { kit, color } = screens[mode];
  return (
    <aside className={s.poster} aria-hidden="true">
      <div className={s.caption}><span>oneVone Studios</span><span>{kit}</span></div>
      <svg className={s.kit} viewBox="0 0 480 500" fill="none">
        <defs>
          <linearGradient id="fabric" x1="0" x2="1" y1=".2" y2=".75">
            <stop stopColor="#112133" stopOpacity=".26" />
            <stop offset=".26" stopColor="white" stopOpacity=".13" />
            <stop offset=".57" stopColor="white" stopOpacity="0" />
            <stop offset=".8" stopColor="#13152d" stopOpacity=".18" />
            <stop offset="1" stopColor="white" stopOpacity=".18" />
          </linearGradient>
          <pattern id="pinstripe" width="16" height="8" patternUnits="userSpaceOnUse">
            <path d="M0 0v8" stroke="white" strokeOpacity=".22" strokeWidth="2" />
          </pattern>
          <path id="shirt" d="M176 46Q240 69 304 46L387 77Q401 82 409 98L460 204L372 244L350 199Q344 314 362 446Q240 475 118 446Q136 314 130 199L108 244L20 204L71 98Q79 82 93 77Z" />
        </defs>
        <use href="#shirt" fill={`hsl(var(${color}))`} />
        <use href="#shirt" fill="url(#pinstripe)" />
        <use href="#shirt" fill="url(#fabric)" />
        <g stroke="currentColor">
          <path d="M26 192L113 232M367 232L454 192M170 47Q240 112 310 47" strokeWidth="16" />
          <path d="M32 180L118 220M362 220L448 180M122 432Q240 459 358 432" strokeWidth="4" />
          <path d="M94 78Q137 107 130 199M386 78Q343 107 350 199" strokeOpacity=".3" strokeWidth="2" />
        </g>
        <g textAnchor="middle" fill="currentColor" fontWeight="900">
          <text x="240" y="151" fontSize="37" letterSpacing="-2">oneVone</text>
          <text x="232" y="347" fontSize="222" letterSpacing="-17">01</text>
          <text x="240" y="404" fontSize="13" letterSpacing="5">STUDIOS</text>
        </g>
      </svg>
      <div className={s.caption}><span>Football esports</span><span>1 vs 1</span></div>
    </aside>
  );
}

export function PlayerAccess({ mode, children }: { mode: Mode; children?: ReactNode }) {
  const signIn = mode === "signin";
  const { label, title, prompt } = screens[mode];
  return (
    <div className={s.page}>
      <header>
        <Link href="/"><Logo size="sm" /></Link>
        <div className={s.switch}>
          <span>{prompt}</span>
          <Link href={signIn ? "/signup" : "/signin"}>
            {signIn ? "Sign up" : "Sign in"} <ArrowUpRight size={16} />
          </Link>
        </div>
      </header>
      <main>
        <div className={s.content}>
          <p className={s.label}>{label}</p>
          <h1>{title}<span>{mode === "recovery" ? "?" : "."}</span></h1>
          {children ?? (
            <div role="status" aria-label={`Loading ${label.toLowerCase()}`} className={s.loading}>
              <div />{mode !== "recovery" && <><div /><div /></>}{mode === "signup" && <div />}<div />
            </div>
          )}
        </div>
        <PlayerKit mode={mode} />
      </main>
      <footer>
        <Link href="/how-it-works">Player handbook</Link>
        <Link href="/support">Need help? <ArrowUpRight size={14} /></Link>
      </footer>
    </div>
  );
}

export function AccessMethods({ mode, busy }: { mode: "signin" | "signup"; busy: boolean }) {
  return (
    <>
      <SocialAuthButtons prefix={mode === "signin" ? "Sign in" : "Sign up"} disabled={busy} />
      <div className={s.divider}>or use email</div>
    </>
  );
}

export function AccessSubmit({ mode, busy, disabled }: { mode: Mode; busy: boolean; disabled?: boolean }) {
  const { action, pending } = screens[mode];
  return (
    <button className={s.submit} type="submit" disabled={busy || disabled} aria-busy={busy}>
      {busy ? <><Loader2 className="motion-safe:animate-spin" size={18} />{pending}</>
        : <>{action} <ArrowUpRight size={18} /></>}
    </button>
  );
}

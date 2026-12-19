import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import s from "./matchday.module.css";

export function MatchdayHeading({ label, title, children }: {
  label: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <header className={s.heading}>
      <div>
        <p className={s.label}>{label}</p>
        <h1>{title}<span>.</span></h1>
        <div className={s.copy}>{children}</div>
      </div>
      <svg aria-hidden="true" viewBox="0 0 210 146" fill="none" className={s.art}>
        <g transform="rotate(-9 105 73)" stroke="#101d30" strokeWidth="2.5">
          <rect x="23" y="24" width="174" height="111" rx="11" fill="#101d30" />
          <rect x="18" y="18" width="174" height="111" rx="11" fill="#baf4e8" />
          <path d="M29 29H181V118H29ZM105 29V118M29 51H52V96H29M181 51H158V96H181" stroke="white" />
          <circle cx="105" cy="73" r="19" stroke="white" />
          <path d="M50 103Q89 30 130 58L163 75" strokeDasharray="5 4" />
          <path d="M152 78L165 76L159 64M63 42l12 12m0-12L63 54M121 93l12 12m0-12-12 12" strokeLinecap="round" />
          <circle cx="50" cy="103" r="8" fill="#e3d8ff" />
          <circle cx="130" cy="58" r="8" fill="#e3d8ff" />
        </g>
      </svg>
    </header>
  );
}

const steps = ["Profile", "Streaming", "Connection", "Ready"];

export function SetupStep({ step, title, description, children, actions }: {
  step: 1 | 2 | 3 | 4;
  title: string;
  description: string;
  children: ReactNode;
  actions: ReactNode;
}) {
  return (
    <div className="min-h-dvh bg-white font-display text-[#101d30]">
      <main className={s.page}>
        <div className="flex items-center justify-between gap-3">
          <Link href="/" className="font-extrabold tracking-tighter">oneVoneStudios</Link>
          <span className={s.label}>Step {step} of {steps.length}</span>
        </div>
        <ol className={s.steps} aria-label="Account setup">
          {steps.map((name, index) => (
            <li key={name} aria-current={index + 1 === step ? "step" : undefined} data-complete={index + 1 < step}>
              {index + 1 < step && <Check size={14} aria-hidden="true" />}{name}
            </li>
          ))}
        </ol>
        <MatchdayHeading label="Player setup" title={title}>{description}</MatchdayHeading>
        {children}
        <div className={s.actions}>{actions}</div>
      </main>
    </div>
  );
}

export function StreamPass({ name, linked, connect }: { name: string; linked: boolean; connect: () => void }) {
  return (
    <div className={s.ticket}>
      <div className={s.body}>
        <span className={s.crest} aria-hidden="true">{name.slice(0, 2)}</span>
        <h2>{name}</h2>
      </div>
      <div className={s.stub} aria-live="polite">
        {linked ? <><Check size={18} /> Linked</> : (
          <button className={s.primary} onClick={connect} aria-label={`Connect ${name}`}>
            Connect <ArrowRight size={16} />
          </button>
        )}
      </div>
    </div>
  );
}

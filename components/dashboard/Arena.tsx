import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowUpRight, Check, Lock, type LucideIcon } from "lucide-react";
import { DialogDescription, DialogTitle } from "@/components/ui/dialog";
import s from "./arena.module.css";

function Pitch() {
  return (
    <svg aria-hidden="true" className={s.pitch} viewBox="0 0 310 210" fill="none">
      <g transform="rotate(-9 155 105)">
        <rect x="29" y="34" width="264" height="164" rx="10" fill="#122133" />
        <rect x="23" y="27" width="264" height="164" rx="10" fill="white" stroke="#122133" strokeWidth="2" />
        <g stroke="#93acae" strokeWidth="1.4">
          <path d="M35 39H275V179H35ZM155 39V179M35 71H72V147H35M275 71H238V147H275M35 91H49V127H35M275 91H261V127H275" />
          <circle cx="155" cy="109" r="27" />
        </g>
        <path d="M81 144Q102 58 158 78T231 102" stroke="#122133" strokeWidth="2.5" strokeDasharray="6 5" />
        <path d="M218 91L233 102L217 110" stroke="#122133" strokeWidth="3" />
        <g stroke="#122133" strokeWidth="2.5" fill="hsl(var(--primary))">
          <circle cx="81" cy="144" r="11" /><circle cx="131" cy="76" r="11" />
          <circle cx="201" cy="133" r="11" fill="hsl(var(--accent-coral))" />
          <path d="M83 62l15 15m0-15L83 77M151 139l15 15m0-15-15 15M194 58l15 15m0-15-15 15" strokeWidth="4" strokeLinecap="round" />
        </g>
      </g>
    </svg>
  );
}

type Step = {
  id: string;
  title: string;
  description: string;
  icon: LucideIcon;
  isCompleted: boolean;
  href: string;
  action: string;
  onClick?: () => void;
};

export function ArenaWelcome({ steps }: { steps: Step[] }) {
  const completed = steps.filter(step => step.isCompleted).length;
  return (
    <div className={s.welcome}>
      <div className={s.intro}>
        <p className={s.label}>Player setup</p>
        <DialogTitle data-arena-title="" className="mt-4 text-[clamp(2rem,5vw,3.3rem)] font-extrabold leading-[1.04] tracking-[-.065em]">
          Welcome to the Arena<span className="text-primary">.</span>
        </DialogTitle>
        <DialogDescription className="mt-4 text-sm leading-relaxed text-slate-600">
          Set up your player profile and find your first league.
        </DialogDescription>
        <Pitch />
        <div className={s.progress}>
          <p>{completed} of {steps.length} completed</p>
          <div aria-hidden="true">
            {steps.map((step, index) => <span key={step.id} className={index < completed ? "bg-primary" : "bg-slate-200"} />)}
          </div>
        </div>
      </div>
      <SetupSteps steps={steps} />
    </div>
  );
}

export function SetupSteps({ steps }: { steps: Step[] }) {
  const next = steps.findIndex(step => !step.isCompleted);
  return (
    <ol className={s.steps}>
      {steps.map(({ id, title, description, icon: Icon, isCompleted, href, action, onClick }, index) => (
        <li key={id} aria-current={index === next ? "step" : undefined}>
          <span className={s.icon} aria-hidden="true">
            {isCompleted ? <Check size={19} /> : <Icon size={19} />}
          </span>
          <div>
            <h3>{title}</h3>
            {index === next && <p>{description}</p>}
            {index === next && <Link className={s.action} href={href} onClick={onClick}>{action} <ArrowUpRight size={16} /></Link>}
          </div>
          {isCompleted ? (
            <Link className={s.review} href={href} onClick={onClick} aria-label={`Review ${title}`}>Review</Link>
          ) : index !== next && (
            <span className="ml-auto text-slate-500"><Lock size={15} /><span className="sr-only">Locked</span></span>
          )}
        </li>
      ))}
    </ol>
  );
}

type Fixture = { live?: boolean; opponent?: string; league: string; href: string; kickoff?: string };
type Pending = { leagueId: string; count: number };
type MatchProps = {
  greeting?: string;
  fixture?: Fixture;
  submit?: Pending;
  confirm?: Pending;
  loading?: boolean;
  children?: ReactNode;
};

function matchAction({ fixture, submit, confirm }: MatchProps) {
  if (fixture?.live) return {
    label: "Live match", title: `Playing ${fixture.opponent || "your opponent"}`,
    detail: fixture.league, href: fixture.href, action: "Enter match hub",
  };
  const pending = submit || confirm;
  if (pending) return {
    label: "Action required", title: submit ? "Report your score" : "Confirm your score",
    detail: `${pending.count} ${pending.count === 1 ? "result needs" : "results need"} your ${submit ? "report" : "confirmation"}.`,
    href: `/league/${pending.leagueId}?tab=matches`, action: submit ? "Submit results" : "Confirm results",
  };
  if (fixture) return {
    label: "Next match", title: `You vs ${fixture.opponent || "TBD"}`,
    detail: [fixture.league, fixture.kickoff].filter(Boolean).join(" · "), href: fixture.href, action: "Match details",
  };
  return {
    label: "Matchday", title: "Ready to play", punctuation: "?",
    detail: "No matches scheduled. Browse leagues to find your next opponent.", href: "/leagues", action: "Browse leagues",
  };
}

function MatchBall() {
  return (
    <svg viewBox="0 0 440 300" className={s.ball} fill="none" aria-hidden="true">
      <defs>
        <radialGradient id="arena-shade" cx=".33" cy=".22" r=".82">
          <stop stopColor="white" stopOpacity=".35" />
          <stop offset=".48" stopColor="#b4d7de" stopOpacity="0" />
          <stop offset=".84" stopColor="#102038" stopOpacity=".38" />
          <stop offset="1" stopColor="#00d8b2" stopOpacity=".36" />
        </radialGradient>
        <clipPath id="arena-ball"><circle r="100" /></clipPath>
      </defs>
      <ellipse cx="232" cy="278" rx="88" ry="7" fill="#122137" opacity=".08" />
      <g transform="rotate(-21 220 150)">
        <rect x="51" y="75" width="330" height="152" rx="76" fill="hsl(var(--primary))" />
        <ellipse cx="220" cy="150" rx="221" ry="58" stroke="#132237" strokeWidth="1.5" strokeDasharray="6 7" />
        <circle cx="38" cy="117" r="8" fill="hsl(var(--accent-purple))" />
      </g>
      <g transform="translate(224 141) rotate(18)" stroke="#122137" strokeLinejoin="round">
        <circle r="100" fill="white" />
        <g clipPath="url(#arena-ball)">
          {[0,72,144,216,288].map(angle => (
            <g key={angle} transform={`rotate(${angle})`}>
              <path d="M0 -34V-66M19 -80Q42 -79 63 -63" strokeWidth="1.6" />
              <path d="M0 -65L-22 -79L-16 -97H16L22 -79Z" fill="#122137" />
              <path d="M-32 -98Q0 -93 32 -98" strokeWidth="2" />
            </g>
          ))}
          <path d="M0 -34L32 -10L20 28H-20L-32 -10Z" fill="#122137" />
          <circle r="100" fill="url(#arena-shade)" strokeWidth="3" />
        </g>
      </g>
      <path d="M88 66V100M71 83H105M342 226L362 246M362 226L342 246" stroke="#122137" strokeWidth="5" />
      <path d="M348 27Q350 59 382 61Q350 64 348 96Q345 64 313 61Q345 59 348 27" fill="hsl(var(--accent-coral))" />
      <path d="M118 175Q121 213 159 216Q121 219 118 257Q115 219 77 216Q115 213 118 175" fill="hsl(var(--accent-purple))" />
    </svg>
  );
}

export function MatchTicket(props: MatchProps) {
  const { label, title, detail, href, action, punctuation = "." } = matchAction(props);
  return (
    <section className={s.ticket} aria-label="Matchday">
      <div className={s.headline}>
        <p className={s.label}>{props.greeting || "Player dashboard"}</p>
        <h1>{props.loading ? "Matchday" : title}<span>{props.loading ? "." : punctuation}</span></h1>
      </div>
      <MatchBall />
      {props.loading ? <p role="status">Loading your matches…</p> : (
        <div className={s.matchInfo}>
          <p className={s.status} data-live={props.fixture?.live || undefined}>{label}</p>
          <p className={s.detail}>{detail}</p>
          <div className={s.actions}>
            <Link className={s.action} href={href}>{action} <ArrowUpRight size={17} /></Link>
            {(props.fixture?.live || (!props.submit && !props.confirm)) && props.children}
          </div>
        </div>
      )}
    </section>
  );
}

export function FormStrip({ stats, results }: {
  stats: { matchesPlayed: number; winRate: number } | null;
  results: string[];
}) {
  return (
    <section className={s.strip} aria-label="Performance">
      <dl className={s.metrics}>
        <div><dt>Matches</dt><dd>{stats?.matchesPlayed ?? "—"}</dd></div>
        <div><dt>Win rate</dt><dd>{stats ? `${stats.winRate}%` : "—"}</dd></div>
        <div>
          <dt>Recent form</dt>
          <dd>
            {results.length ? results.slice(0, 5).map((result, index) => (
              <span key={index} data-result={result} title={result === "W" ? "Win" : result === "L" ? "Loss" : "Draw"}>{result}</span>
            )) : <small>No recent matches</small>}
          </dd>
        </div>
      </dl>
      <Link href="/stats">My stats <ArrowUpRight size={16} /></Link>
    </section>
  );
}

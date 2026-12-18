import Link from "next/link";
import { ArrowUpRight, ChevronDown, Gamepad2, Medal, Radio, Ticket, Trophy, UserRound } from "lucide-react";
import Footer from "@/components/Footer";
import LandingNav from "@/components/landing/LandingNav";
import { PromotionalCardVIP } from "@/components/promotional-cards/PromotionalCardVIP";
import guide from "./guide.module.css";
import GuideIndex from "./GuideIndex";

const steps = [
  {
    id: "setup", label: "Setup", icon: UserRound, title: "Set up your player profile",
    tasks: ["Create an account and verify your email.", "Choose your console and enter your EA SPORTS FC gamertag exactly as it appears in the game."],
    href: "/signup", action: "Create account",
  },
  {
    id: "promotion", label: "Leagues", icon: Medal, title: "Choose a league",
    tasks: ["Filter leagues by platform and skill tier.", "Check the entry requirements, prize pool and fixture dates before joining."],
    href: "/leagues", action: "Browse leagues",
  },
  {
    id: "leagues", label: "Match room", icon: Gamepad2, title: "Play and report a match",
    tasks: ["Open the match room from your fixture and check in.", "Confirm your opponent’s gamertag and arrange the in-game invite.", "After the final whistle, submit the score and any required proof."],
    href: "/rules", action: "Read match rules",
  },
  {
    id: "matchday", label: "Streaming", icon: Radio, title: "Stream your fixture",
    tasks: ["Connect Twitch or YouTube in your profile.", "Start broadcasting before kickoff and check that the stream appears in your match room."],
    href: "/watch", action: "Watch matches",
  },
  {
    id: "passes", label: "Promotional cards", icon: Ticket, title: "Use a promotional card",
    tasks: ["Finish in the top three of your division to mint a promotional card.", "Surrender the card to move up, or list it on the marketplace for another player."],
    href: "/store", action: "Explore the store",
  },
  {
    id: "rewards", label: "Rewards", icon: Trophy, title: "Earn rewards and qualify",
    tasks: ["Check the final standings. Players in prize positions earn a share of the league pool.", "Finish in the top four of an Elite division to earn a Champions League pass."],
    href: "/champions-league", action: "Explore Champions League",
  },
] as const;

export default function HowItWorks() {
  return (
    <div className="overflow-x-clip selection:bg-primary selection:text-foreground">
      <LandingNav />
      <main className={guide.handbook}>
        <header>
          <p>Player handbook</p>
          <h1>How it works</h1>
          <span>From your first fixture to the Champions League, in six steps.</span>
          <svg className={guide.tactics} aria-hidden="true" viewBox="0 0 320 170" fill="none" stroke="currentColor" strokeWidth="1.5">
            <g opacity=".27">
              <rect x="12" y="8" width="296" height="154" rx="5" />
              <path d="M160 8v154M12 43h45v84H12m296 0h-45V43h45M12 66h17v38H12m296 0h-17V66h17" />
              <circle cx="160" cy="85" r="27" />
            </g>
            <path d="M67 116Q111 40 172 99T273 54" strokeDasharray="4 5" />
            <path d="M262 61l12-10 3 15" strokeWidth="2" strokeLinecap="round" />
            <g stroke="hsl(var(--accent-purple))" strokeWidth="3" strokeLinecap="round">
              <path d="M81 46l10 10m0-10L81 56M202 70l10 10m0-10l-10 10M240 117l10 10m0-10l-10 10" />
            </g>
            <g fill="white" stroke="hsl(var(--primary))" strokeWidth="4">
              <circle cx="67" cy="116" r="6" /><circle cx="133" cy="78" r="6" /><circle cx="217" cy="115" r="6" />
            </g>
          </svg>
        </header>
        <GuideIndex items={steps.map(({ id, label, icon: Icon }) => ({
          id, label, icon: <Icon size={17} aria-hidden />,
        }))} />
        <div className={guide.steps}>
          {steps.map(({ id, title, tasks, href, action }, i) => (
          <section key={id} id={id} aria-labelledby={`${id}-title`}>
            <span aria-hidden="true">0{i + 1}</span>
            <h2 id={`${id}-title`}>{title}</h2>
            <ul>{tasks.map(task => <li key={task}>{task}</li>)}</ul>
            {id === "passes" && (
              <details>
                <summary>See example passes <ChevronDown size={18} /></summary>
                <div className={guide.cards}>
                <PromotionalCardVIP skillTier="ELITE" tierType="PREMIER" valueCoins={5000} currency="USD"
                  status="OWNED" label="Elite Tier Premier Division Access" className="h-[300px] min-h-[300px] sm:h-[428px] sm:min-h-[428px]" />
                <PromotionalCardVIP skillTier="CHAMPIONS" tierType="LEAGUE" valueCoins={15000} currency="USD"
                  status="LISTED" label="Exclusive Champions League Pass" className="h-[300px] min-h-[300px] sm:h-[428px] sm:min-h-[428px]" />
                </div>
              </details>
            )}
            <Link href={href}>{action} <ArrowUpRight size={16} /></Link>
          </section>
          ))}
          <aside>Still have questions? <Link href="/support">Get support <ArrowUpRight size={16} /></Link></aside>
        </div>
      </main>
      <Footer />
    </div>
  );
}

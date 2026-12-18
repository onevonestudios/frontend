import { StoryArtwork } from "./StoryArtwork";
import Link from "next/link";
import { ArrowDown, ArrowUpRight, Gamepad2, Radio, Trophy } from "lucide-react";
import MatchBall from "./MatchBall";
import DigitalAssets from "./DigitalAssets";
import s from "./story.module.css";

const chapters = [
  {
    id: "setup", label: "Kickoff", title: "Pick up the controller.",
    copy: "Set up your player profile, add your gamertag and find your first EA SPORTS FC opponent.",
    href: "/how-it-works", action: "How it works",
  },
  {
    id: "leagues", label: "Leagues", title: "Make every match count.",
    copy: "Join a league, meet your opponent in the match room and play your fixture. Every result shapes the table.",
    href: "/leagues", action: "Find a league",
  },
  {
    id: "promotion", label: "Promotion", title: "Climb the table.",
    copy: "Finish in the promotion places to move up a division. At the other end of the table, fight to stay up.",
    href: "/scores", action: "See results",
  },
  {
    id: "matchday", label: "Matchday", title: "Go live.",
    copy: "Share your matches on Twitch or YouTube. When you’re off the pitch, watch the rest of the league play.",
    href: "/watch", action: "Watch matches",
  },
  {
    id: "rewards", label: "Rewards", title: "Take home the glory.",
    copy: "Compete for rewards and a place in the Champions League. Follow the bracket all the way to the final.",
    href: "/champions-league", action: "Explore Champions League",
  },
] as const;

export default function ConsoleStory() {
  return (
    <main className={s.story}>
      <section data-scene="" className={`${s.scene} ${s.hero}`} aria-labelledby="kickoff-title">
        <h1 id="kickoff-title"><span>Play.</span><span className="text-gradient-primary">Compete.</span></h1>
        <div className={s.center} data-ball=""><MatchBall /></div>
        <div className={s.intro}>
          <p className={s.label}>1v1 football esports</p>
          <p>Play EA SPORTS FC, climb the leagues and win rewards.</p>
          <Link className={s.cta} href="/signup">Sign up free <ArrowUpRight size={18} /></Link>
        </div>
        <div className={s.formats}>
          <Link href="/leagues"><Gamepad2 /> Pro leagues</Link>
          <Link href="/champions-league"><Trophy /> Champions League</Link>
          <Link href="/watch"><Radio /> Watch live</Link>
        </div>
        <a href="#setup" className={s.scroll}>01 / Overview <ArrowDown size={16} /></a>
      </section>
      {chapters.map(({ id, label, title, copy, href, action }, i) => (
        <section data-scene="" id={id} key={id} className={`${s.scene} ${s.chapter} ${s[id]}`}>
          <div className={s.art} aria-hidden="true">
            <StoryArtwork scene={id} />
            <div data-ball="" className={s.target} />
          </div>
          <div className={s.copy}>
            <p className={s.label}>0{i + 2} / {label}</p>
            <h2>{title}</h2>
            <p>{copy}</p>
            <Link className={s.link} href={href}>{action} <ArrowUpRight size={18} /></Link>
          </div>
        </section>
      ))}
      <DigitalAssets />
      <section data-scene="" className={`${s.scene} ${s.finish}`}>
        <div data-ball="" className={s.finalBall} />
        <h2>Ready to <span className="text-gradient-primary">play?</span></h2>
        <Link href="/signup" className={s.cta}>Create account <ArrowUpRight size={18} /></Link>
        <Link href="/signin" className={s.link}>Sign in</Link>
      </section>
    </main>
  );
}

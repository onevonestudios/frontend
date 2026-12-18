import Link from "next/link";
import { ArrowRight, ArrowUpRight, Heart, MessageCircle, Music2, Trophy, Twitch, Twitter, Youtube } from "lucide-react";
import { EXTERNAL_LINKS } from "@/lib/constants/site";
import s from "./community.module.css";

const channels = [
  { name: "X / Twitter", icon: Twitter, href: EXTERNAL_LINKS.x, detail: "League news and patch notes" },
  { name: "Twitch", icon: Twitch, href: EXTERNAL_LINKS.twitch, detail: "Live tournaments and featured matches" },
  { name: "TikTok", icon: Music2, href: EXTERNAL_LINKS.tiktok, detail: "Top goals and player clips" },
  { name: "YouTube", icon: Youtube, href: EXTERNAL_LINKS.youtube, detail: "Match replays and tutorials" },
];

export function CommunityBoard({ onDonate, discord = EXTERNAL_LINKS.discord }: {
  onDonate: () => void;
  discord?: string;
}) {
  return (
    <div className={s.board}>
      <p className={s.label}>Player network</p>
      <h1>Community<span>.</span></h1>
      <section className={s.strip}>
        <MessageCircle size={44} aria-hidden />
        <div>
          <h2>Meet on Discord<span>.</span></h2>
          <p>Find a practice partner, talk tactics or ask the team for help.</p>
        </div>
        {discord && discord !== "#" ? (
          <a href={discord} target="_blank" rel="noopener noreferrer">Join Discord <ArrowUpRight size={18} /></a>
        ) : (
          <Link href="/support">Request an invite <ArrowRight size={18} /></Link>
        )}
      </section>
      <div className={s.columns}>
        <section>
          <h2>Official channels<span>.</span></h2>
          <div className={s.tickets}>
            {channels.map(({ name, icon: Icon, href, detail }) => (
              <a key={name} href={href} target="_blank" rel="noopener noreferrer">
                <div><Icon aria-hidden /><ArrowUpRight size={20} aria-hidden /></div>
                <h3>{name}</h3>
                <p>{detail}</p>
                <strong>@onevonestudios</strong>
              </a>
            ))}
          </div>
        </section>
        <section>
          <h2>Code of conduct<span>.</span></h2>
          <div className={s.rules}>
            <ol>
              <li><b>Respect other players</b><p>No harassment, hate speech or abuse, in chat or in game.</p></li>
              <li><b>Play fair</b><p>Cheating, smurfing or exploiting bugs results in an immediate ban.</p></li>
              <li><b>Protect your account</b><p>Never share your password. Staff will never ask for it.</p></li>
            </ol>
            <Link href="/rules">Read full guidelines <ArrowRight size={18} /></Link>
            <Link href="/support">Contact support <ArrowRight size={18} /></Link>
          </div>
        </section>
      </div>
      <div className={s.actions}>
        <Link href="/leagues"><Trophy size={20} /> View tournaments <ArrowRight size={18} /></Link>
        <button type="button" onClick={onDonate}><Heart size={20} /> Donate to the community <ArrowRight size={18} /></button>
      </div>
    </div>
  );
}

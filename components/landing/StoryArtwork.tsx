import { Radio } from "lucide-react";
import s from "./story.module.css";

export function StoryArtwork({ scene }: { scene: "setup" | "leagues" | "promotion" | "matchday" | "rewards" }) {
  switch (scene) {
    case "setup":
      return (
        <svg viewBox="0 0 400 260" className={s.controller}>
          <defs>
            <linearGradient id="shell" x2=".35" y2="1">
              <stop stopColor="white" /><stop offset=".65" stopColor="#edf2f6" />
              <stop offset="1" stopColor="#9daebe" />
            </linearGradient>
          </defs>
          <path fill="currentColor" d="M64 66Q65 10 117 18H283Q335 10 336 66L354 160H46Z" />
          <path fill="url(#shell)" stroke="#becbd3" strokeWidth="2"
            d="M48 79Q65 20 114 30Q200 44 286 30Q335 20 352 79C418 285 342 279 296 194L271 158H129L104 194C58 279 -18 285 48 79Z" />
          <path fill="currentColor" d="M135 42H265L248 105H152Z" />
          <path stroke="hsl(var(--primary))" strokeWidth="4" d="M153 105H247" />
          <path fill="currentColor" d="M82 56h20v22h22v20h-22v22H82V98H60V78h22Z" />
          {[151,249].map(x => <g key={x}>
            <circle cx={x} cy="148" r="32" fill="#111827" />
            <circle cx={x} cy="144" r="24" fill="currentColor" stroke="#586579" strokeWidth="3" />
          </g>)}
          {["primary","accent-coral","accent-purple","foreground"].map((token,i) =>
            <circle key={token} cx="306" cy="63" r="11" transform={`rotate(${90*i} 306 89)`}
              fill={`hsl(var(--${token}))`} stroke="currentColor" strokeWidth="4" />)}
        </svg>
      );
    case "leagues":
      return <div className={s.pitch}><span /><span /></div>;
    case "promotion":
      return <div className={s.ranks}>{["III", "II", "I"].map(rank => <b key={rank}>{rank}</b>)}</div>;
    case "matchday":
      return (
        <div className={s.broadcast}>
          <div className={s.screen}>
            <span className={s.live}><Radio /> LIVE</span>
            <div className={s.score}>
              <span>HOME</span><strong>2 – 1</strong><span>AWAY</span>
            </div>
            <div className={s.timeline}>89:42</div>
          </div>
        </div>
      );
    case "rewards":
      return (
        <svg viewBox="0 0 300 320" className={s.cup}>
          <defs>
            <linearGradient id="silver">
              <stop stopColor="#667489" /><stop offset=".18" stopColor="white" />
              <stop offset=".4" stopColor="#a9bac8" /><stop offset=".68" stopColor="white" />
              <stop offset=".9" stopColor="#647488" /><stop offset="1" stopColor="#cad6da" />
            </linearGradient>
          </defs>
          <path d="M75 66H22Q28 162 124 171M225 66H278Q272 162 176 171"
            fill="none" stroke="url(#silver)" strokeWidth="16" />
          <path fill="url(#silver)" d="M59 38H241Q232 164 169 191Q158 244 214 254H86Q142 244 131 191Q68 164 59 38Z" />
          <path stroke="hsl(var(--primary))" strokeWidth="10" d="M55 38H245M127 199H173" />
          <path fill="currentColor" d="M85 254H215L231 289H69Z" />
          <text x="150" y="279" textAnchor="middle" fill="white" fontWeight="800">oneVone</text>
        </svg>
      );
  }
}

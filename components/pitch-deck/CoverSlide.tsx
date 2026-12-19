import { Gamepad2, Smartphone } from "lucide-react";
import { Logo } from "@/components/brand/Logo";
import { projectBall } from "@/components/landing/football";
import styles from "./deck.module.css";
import s from "./kickoff.module.css";

export function CoverSlide() {
  return (
    <section className={styles.slide}>
      <div className={s.cover}>
        <div>
          <Logo size="md" />
          <h1>One game<span>.</span><br />Two arenas<span>.</span></h1>
          <p>Competitive 1v1 football, from season-long console leagues to daily matches on FC Mobile.</p>
          <a href="https://onevonestudios.com">onevonestudios.com</a>
        </div>
        <div className={s.art} aria-hidden="true">
          <svg viewBox="0 0 480 500" fill="none">
            <g transform="rotate(12 240 250)">
              <rect x="67" y="36" width="346" height="428" rx="28" fill="#baf4e8" />
              <g stroke="#fff" strokeWidth="4">
                <path d="M88 58H392V442H88Z M88 250H392 M154 58V121H326V58 M154 442V379H326V442" />
                <circle cx="240" cy="250" r="65" />
              </g>
            </g>
            <path d="M365 28L377 58L408 70L377 82L365 113L353 82L322 70L353 58Z" fill="#ff886f" />
            <g transform="translate(231 244) rotate(-16) scale(1.59)">
              <circle cy="6" r="101" fill="#101d30" />
              <circle r="100" fill="white" />
              {projectBall(0).map((d, i) => (
                <path key={i} d={d} stroke="#101d30" strokeWidth=".8" strokeLinejoin="round"
                  fill={i >= 12 ? "none" : i === 5 ? "#e3d8ff" : i % 3 === 1 ? "#24dab9" : "#101d30"} />
              ))}
              <text textAnchor="middle" y="3" fontSize="10" fontWeight="800" fill="white">oneVone</text>
            </g>
          </svg>
          <span><Gamepad2 /> Console leagues</span>
          <span><Smartphone /> FC Mobile</span>
        </div>
      </div>
    </section>
  );
}

import styles from "./deck.module.css";
import s from "./product.module.css";

const plays = [
  {
    step: "Enter",
    console: "Verify your skill level and join a league for the season.",
    mobile: "Save your in-game name and activate today’s day pass.",
  },
  {
    step: "Pair up",
    console: "Check the fixture list and meet your scheduled rival.",
    mobile: "Tap Find Match. Matchmaking pairs you with another online player.",
  },
  {
    step: "Prove it",
    console: "For paid matches, stream on Twitch or YouTube with a unique match code. Submit the score.",
    mobile: "Submit the score in the match room. Streaming is optional.",
  },
  {
    step: "Move up",
    console: "Verified results update the table. Top finishers earn cash and promotional cards.",
    mobile: "Verified results count toward daily and monthly leaderboards and prize eligibility.",
  },
];

export function HowItWorksSlide() {
  return (
    <section className={styles.slide}>
      <h2>From kick-off to payout<span className={s.teal}>.</span></h2>
      <div className={s.playbook}>
        <svg aria-hidden="true" viewBox="0 0 1000 140" fill="none" stroke="currentColor">
          <path d="M10 8H990V132H10Z M500 8V132 M10 24H75V116H10 M990 24H925V116H990" />
          <circle cx="500" cy="70" r="43" />
          <g stroke="#baf4e8" strokeWidth="3">
            <path d="M125 98L375 39L625 94L875 42L974 69" strokeDasharray="9 6" />
            <path d="M961 55L979 70L956 75" />
          </g>
          {[98, 39, 94, 42].map((y, index) => (
            <g key={y} transform={`translate(${125 + index * 250} ${y})`} stroke="none">
              <circle r="24" fill={index % 2 ? "#e3d8ff" : "#baf4e8"} />
              <text y="7" textAnchor="middle" fill="#101d30" fontSize="21" fontWeight="800">{index + 1}</text>
            </g>
          ))}
        </svg>
        <ol>
          {plays.map((play) => (
            <li key={play.step}>
              <h3>{play.step}</h3>
              <p><b className={s.label}>Console / PC</b>{play.console}</p>
              <p><b className={s.label}>FC Mobile</b>{play.mobile}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

import styles from "./deck.module.css";
import s from "./market.module.css";

const milestones = [
  {
    when: "Q1–Q3 2026", title: "EA FC console", target: "100–200", unit: "players",
    play: "Recruit through 10 FC creators for Season 1. Offer four tiers at $10–100 per season.",
    goal: "80%+ completion and all winners paid",
  },
  {
    when: "Q4 2026 – Q2 2027", title: "FC Mobile", target: "500–1,000", unit: "mobile players",
    play: "Launch day passes with 15 creators. Run daily and monthly leaderboards. Model $5–25 in player spend.",
    goal: "70%+ completion and 2× console volume",
  },
  {
    when: "Q3 2027+", title: "Add NBA 2K", target: "10,000", unit: "players across 3 titles",
    play: "Bring NBA 2K creators into the network and expand across console and mobile.",
    goal: "$700k+ ARR at target scale (illustrative)",
  },
];

export function TractionSlide() {
  return (
    <section className={styles.slide}>
      <header className={s.heading}>
        <p>Launch plan / Projected milestones</p>
        <h2>Prove the season. Then go mobile<span>.</span></h2>
      </header>
      <ol className={s.timeline}>
        {milestones.map(({ when, title, target, unit, play, goal }) => (
          <li key={title}>
            <div><small>{when}</small><h3>{title}</h3></div>
            <div><strong>{target}</strong>{unit}</div>
            <p>{play}</p>
            <div><small>Success target</small><b>{goal}</b></div>
          </li>
        ))}
      </ol>
      <div className={s.economics}>
        <div><h3>Projected economics</h3>60% mobile / 40% console blend</div>
        <table aria-label="Projected unit economics in USD">
          <thead><tr><th>Platform</th><th>CAC</th><th>LTV</th><th>LTV:CAC</th></tr></thead>
          <tbody>
            <tr><th scope="row">Console</th><td>$10–13</td><td>$48</td><td>3.7–4.8×</td></tr>
            <tr><th scope="row">Mobile</th><td>$3–5</td><td>$12</td><td>2.4–4.0×</td></tr>
            <tr><th scope="row">Blended</th><td>$6–8</td><td>~$26</td><td>~3.8×</td></tr>
          </tbody>
        </table>
      </div>
    </section>
  );
}

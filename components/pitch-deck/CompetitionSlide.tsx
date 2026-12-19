import styles from "./deck.module.css";
import s from "./market.module.css";

export function CompetitionSlide() {
  return (
    <section className={styles.slide}>
      <header className={s.heading}>
        <p>Competition / What players return for</p>
        <h2>One result can shape next season<span>.</span></h2>
      </header>
      <div className={s.comparison}>
        <div>
          <h3>Where players compete</h3>
          <dl className={s.field}>
            <dt>ACGL</dt>
            <dd>Weekly cups in South Africa. Selected events offer ZAR 1k–5k in cash prizes, with admins reviewing screenshots.</dd>
            <dt>EA Ranked</dt>
            <dd>Official matchmaking, ranked progression and in-game rewards.</dd>
            <dt>Discord leagues</dt>
            <dd>Community organizers manage tables, settle disputes and set prizes.</dd>
          </dl>
          <p className={s.note}>ACGL event examples: acgl.gg and Esports Central (2021–2024). Formats and prizes vary by event.</p>
        </div>
        <div className={s.onevone}>
          <h3>oneVone / Console seasons</h3>
          <p>Players enter a league pyramid for cash prizes. Match codes link results to stream footage for review.</p>
          <div>
            <strong>Top 3</strong>
            <p>Each eligible finisher earns a promotional card. Use it to move up next season, trade it or sell it on the marketplace for a <b>12% fee per sale.</b></p>
          </div>
          <div>
            <strong>Top 4</strong>
            <p>From each Elite division, four players qualify for a <b>16-player Champions League.</b> Sponsors would fund the prizes. No player buy-in.</p>
          </div>
          <small>Year 2+ sponsorship plan · No contracts signed</small>
        </div>
      </div>
      <p className={s.rule}><b>FC Mobile</b> uses a different format: day passes to compete on daily and monthly leaderboards.</p>
    </section>
  );
}

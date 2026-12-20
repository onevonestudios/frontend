import styles from "./deck.module.css";
import s from "./product.module.css";

export function SolutionSlide() {
  return (
    <section className={styles.slide}>
      <h2>That 2–1 win is worth three points<span className={s.teal}>.</span></h2>
      <div className={s.tickets}>
        <article>
          <p className={s.label}>Console / PS5 · Xbox · PC</p>
          <h3>Fight for promotion</h3>
          <p>Join a 20-player EA SPORTS FC league. Every fixture shapes the table. Three points could earn you promotion to face tougher rivals next season or save you from relegation.</p>
          <strong>$10–$100 per paid season</strong>
        </article>
        <article>
          <p className={s.label}>FC Mobile / iOS · Android</p>
          <h3>Climb today’s table</h3>
          <p>Get a day pass and enter the daily pool. Random matchmaking pairs you with other players. Earn points toward daily cash prizes and a place on the monthly leaderboard.</p>
          <strong>Unlimited matches until midnight</strong>
        </article>
      </div>
      <p className={s.strip}>
        <b>From points to prizes</b>
        oneVone verifies results and resolves disputes before paying cash prizes to qualifying finishers.
      </p>
    </section>
  );
}

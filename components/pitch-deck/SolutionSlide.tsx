import styles from "./deck.module.css";
import s from "./product.module.css";

export function SolutionSlide() {
  return (
    <section className={styles.slide}>
      <h2>Two ways to compete in EA SPORTS FC<span className={s.teal}>.</span></h2>
      <div className={s.tickets}>
        <article>
          <p className={s.label}>Console / PS5 · Xbox · PC</p>
          <h3>Play a season</h3>
          <p>Meet your 1v1 rivals in scheduled fixtures. A win earns three points in the fight for promotion or against relegation.</p>
          <strong>$10–$100 per paid season</strong>
        </article>
        <article>
          <p className={s.label}>FC Mobile / iOS · Android</p>
          <h3>Play for the day</h3>
          <p>Get a day pass and find an opponent through matchmaking. Verified results count toward daily and monthly leaderboards.</p>
          <strong>Unlimited matches until midnight in Lagos</strong>
        </article>
      </div>
      <p className={s.strip}>
        <b>OneVOne verifies the score.</b>
        We review disputes before paying cash prizes to winners’ wallets.
      </p>
      <p className={s.caption}>Football first. Future titles: NBA 2K, Madden, F1 and UFC.</p>
    </section>
  );
}

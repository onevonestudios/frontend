import styles from "./deck.module.css";
import s from "./product.module.css";

export function ProblemSlide() {
  return (
    <section className={styles.slide}>
      <h2>You won 2–1. What changes tomorrow<span className={s.teal}>?</span></h2>
      <div className={s.report}>
        <figure className={s.incident}>
          <figcaption className={s.label}>EA SPORTS FC / Full time</figcaption>
          <div className={s.score}>2 : 1</div>
          <p>You beat a friend at home.</p>
          <strong>Play again?</strong>
        </figure>
        <dl className={s.notes}>
          <dt>Fans know what a win means</dt>
          <dd>They follow the Premier League, La Liga and the World Cup. One goal can change the table, keep a club up or send a country through.</dd>
          <dt>Console and PC players want a season of their own</dt>
          <dd>A friendly at home ends with bragging rights. There’s no promotion to face tougher rivals, no fight against relegation and no record that shapes next season.</dd>
          <dt>Mobile players want more than a rematch</dt>
          <dd>Beating AI or the same friend on FC Mobile can feel isolated. Those wins don’t add up to points on a daily leaderboard or a shot at cash prizes.</dd>
        </dl>
      </div>
      <div className={s.sources}>
        <p><b>14.5M+</b> active FC 24 accounts on console and PC in month one. <cite>EA, Q2 FY24</cite></p>
        <p><b>100M+</b> active mobile users in the community at FC Mobile’s launch. <cite>EA, Sept 2023</cite></p>
        <p><b>349M</b> gamers in Africa, roughly 87% mobile-first. <cite>Carry1st × Newzoo, 2024</cite></p>
      </div>
    </section>
  );
}

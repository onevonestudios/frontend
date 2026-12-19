import styles from "./deck.module.css";
import s from "./product.module.css";

export function ProblemSlide() {
  return (
    <section className={styles.slide}>
      <h2>Millions play. A win can be hard to prove<span className={s.teal}>.</span></h2>
      <div className={s.report}>
        <figure className={s.incident}>
          <figcaption className={s.label}>Match report / Example</figcaption>
          <div className={s.score}>2 : 1</div>
          <p>85′ &nbsp; Connection lost</p>
          <strong>Result disputed</strong>
        </figure>
        <dl className={s.notes}>
          <dt>Fixtures live in group chats</dt>
          <dd>Outside EA SPORTS FC’s ranked modes, players arrange 1v1s on Discord and organisers track results in spreadsheets.</dd>
          <dt>Progress disappears at reset</dt>
          <dd>A rank on console, PC or FC Mobile rarely carries over into a league place or a lasting record.</dd>
          <dt>Prize money depends on proof</dt>
          <dd>When players disagree, who checks their identities, reviews the match and decides who gets paid?</dd>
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

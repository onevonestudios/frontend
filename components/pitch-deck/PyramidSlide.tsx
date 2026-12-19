import styles from "./deck.module.css";
import s from "./product.module.css";

const tiers = [
  ["Elite", "$80–$100"],
  ["Advanced", "$50–$80"],
  ["Intermediate", "$10–$40"],
  ["Beginners", "Free"],
];

export function PyramidSlide() {
  return (
    <section className={styles.slide}>
      <h2>The console league pyramid<span className={s.teal}>.</span></h2>
      <div className={s.pyramid}>
        <figure>
          <figcaption className={s.label}>Console & PC / Season entry</figcaption>
          <ol>
            {tiers.map(([name, price]) => (
              <li key={name}><strong>{name}</strong><span>{price}</span></li>
            ))}
          </ol>
          <p>Four divisions per tier: Academy, Conference, Regional and Premier.</p>
        </figure>
        <dl className={s.notes}>
          <dt>Top 3 up ↑ &nbsp; Bottom 3 down ↓</dt>
          <dd>Final standings decide promotion and relegation for next season.</dd>
          <dt>Promotional cards</dt>
          <dd>The top 3 each earn a card for a specific tier and division. Entry still costs full price. Use, trade or sell the card, with a 12% marketplace fee.</dd>
          <dt>Champions League</dt>
          <dd>The top 4 in each Elite division qualify for the season’s 16-player finale.</dd>
        </dl>
      </div>
      <p className={s.strip}>
        <b>320 seats per season</b>
        4 tiers × 4 divisions = 16 leagues of 20 players each
      </p>
    </section>
  );
}

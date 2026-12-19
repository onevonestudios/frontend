import styles from "./deck.module.css";
import css from "./economics.module.css";

const allocations = [
  ["Team", "40%", "$300k", "Hire leads for operations and partnerships, plus a community manager."],
  ["Marketing", "30%", "$200k", "Influencer partnerships, player acquisition and content."],
  ["Product", "20%", "$150k", "Finish the platform and support multiple games."],
  ["Operations", "10%", "$100k", "Legal, compliance and payment infrastructure."],
];

export function TheAskSlide() {
  return (
    <section className={styles.slide}>
      <h2>Raising $500k–$1M in seed funding<span className={css.dot}>.</span></h2>
      <div className={css.columns}>
        <div>
          <h3 className={css.label}>Use of funds · target mix and illustrative amounts</h3>
          <ul className={`${css.list} ${css.funds}`}>
            {allocations.map(([name, share, amount, purpose]) => (
              <li key={name}>
                <b>{share}</b>
                <div><strong>{name}</strong><p>{purpose}</p></div>
                <strong>{amount}</strong>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h3 className={css.label}>Target milestones</h3>
          <ol className={css.list}>
            <li><div><strong>Console season 1</strong><p>Test the model with 100–200 players.</p></div></li>
            <li><div><strong>Year 1</strong><p>Reach 1,000 players and $54k in revenue.</p></div></li>
            <li><div><strong>Year 2</strong><p>Prepare to expand into NBA 2K.</p></div></li>
            <li><div><strong>Series A readiness</strong><p>Target Series A metrics within the planned runway.</p></div></li>
          </ol>
        </div>
      </div>
      <div className={css.strip}>
        <span>Pre-money valuation<strong>$1–2M</strong></span>
        <span>Planned runway<strong>18–24 months</strong></span>
        <span>Original target close<strong>Q3 2026</strong></span>
        <a href="mailto:founders@onevonestudios.com">founders@onevonestudios.com ↗</a>
      </div>
    </section>
  );
}

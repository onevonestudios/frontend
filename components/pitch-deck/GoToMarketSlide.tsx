import styles from "./deck.module.css";
import s from "./market.module.css";

const phases = [
  { label: "Launch", cost: "$3–5", ratio: 6.5 },
  { label: "Referrals", cost: "$5–8", ratio: 3.8 },
  { label: "Global", cost: "$8–12", ratio: 2.6 },
];

export function GoToMarketSlide() {
  return (
    <section className={styles.slide}>
      <header className={s.heading}>
        <p>Go-to-market / Africa first</p>
        <h2>Creators recruit the first rivals<span>.</span></h2>
      </header>
      <div className={s.strategy}>
        <div className={s.launch}>
          <small>Months 1–3 / Season 1 target</small>
          <strong>100–200</strong>
          <h3>paying players</h3>
          <p>Partner with 5–10 FC creators with 5k–50k followers each in Nigeria, Ghana, Kenya and South Africa.</p>
          <p>Recruit on WhatsApp, Discord, Reddit and X. Test paid social with $500–$1,000.</p>
        </div>
        <div className={s.expansion}>
          <div>
            <small>Months 4–12 / Referrals</small>
            <h3>Target ~1,000 paying players</h3>
            <p>Use player stories and referrals to reach 10 priority countries. Add NBA 2K in Year 2 and aim for ~10,000 players across titles.</p>
          </div>
          <div>
            <small>Year 3+ / Global</small>
            <h3>Take 3–5 titles into new markets</h3>
            <p>Localize for Southeast Asia and Latin America. Pursue regional Champions League sponsors and B2B licensing.</p>
          </div>
          <figure className={s.ratios}>
            <figcaption>Modeled LTV:CAC · ~$26 lifetime value per player</figcaption>
            {phases.map(({ label, cost, ratio }) => (
              <div key={label}>
                <b>{label}</b><span>{cost} CAC</span>
                <div className={s.track}><div style={{ width: `${ratio / phases[0].ratio * 100}%` }} /></div>
                <b>~{ratio}×</b>
              </div>
            ))}
          </figure>
        </div>
      </div>
      <p className={s.rule}>As paid acquisition gets more expensive, expand ad spend only after player revenue justifies the cost.</p>
    </section>
  );
}

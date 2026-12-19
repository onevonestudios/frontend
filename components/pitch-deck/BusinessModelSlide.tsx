import styles from "./deck.module.css";
import css from "./economics.module.css";

const streams = [
  ["Console entry", "Year 1+", "$10–100 per season", "~$54 / player / year"],
  ["Mobile entry", "Year 2+", "$5–25 per season equivalent (model only)", "~$18 / player / year"],
  ["Promo cards", "Year 1+", "First-party drops and a 12% fee on secondary sales", "~$0.30–1.00 / player / season"],
  ["Spectator economy", "Year 3+", "Betting and fantasy affiliates, in-stream ads and pick’em", "~$15M / year at 1M players"],
  ["B2B licensing", "Year 4+", "Champions League title sponsorship, regional federations and cups", "$17.5M / year potential"],
];

const benchmarks = [
  ["Intermediate entry", "$40", "$10"],
  ["Platform share (30%)", "$12", "$3"],
  ["Direct costs", "~$1", "~$0.50"],
  ["Contribution", "~$11 (92%)", "~$2.50 (83%)"],
  ["LTV (4 seasons)", "$48", "$12"],
  ["Target CAC", "$10–13", "$3–5"],
  ["LTV:CAC", "3.7–4.8x", "2.4–4.0x"],
];

export function BusinessModelSlide() {
  return (
    <section className={styles.slide}>
      <h2>Five revenue streams. Two pricing tiers<span className={css.dot}>.</span></h2>
      <div className={css.columns}>
        <div>
          <h3 className={css.label}>Revenue model · USD</h3>
          <ol className={css.list}>
            {streams.map(([name, year, detail, estimate]) => (
              <li key={name}>
                <div><strong>{name}</strong> <small>{year}</small><p>{detail}</p></div>
                <b>{estimate}</b>
              </li>
            ))}
          </ol>
        </div>
        <div>
          <table className={css.ledger}>
            <thead>
              <tr><th scope="col">Season model</th><th scope="col">Console</th><th scope="col">Mobile</th></tr>
            </thead>
            <tbody>
              {benchmarks.map(([metric, consoleValue, mobile]) => (
                <tr key={metric}><th scope="row">{metric}</th><td>{consoleValue}</td><td>{mobile}</td></tr>
              ))}
            </tbody>
          </table>
          <div className={css.notes}>
            <p><strong>FC Mobile</strong> uses day passes and daily/monthly rankings. Mobile season figures are modeled benchmarks, not live prices.</p>
            <p>Margins apply only to the platform share after payment and streaming costs, not company-wide. Mobile assumes lower bandwidth.</p>
          </div>
        </div>
      </div>
      <div className={css.strip}>
        <p>Blended model · 60% mobile / 40% console<br />Target LTV:CAC &gt; 2x, pending pilot data</p>
        <span>Avg. LTV<strong>~$26</strong></span>
        <span>Avg. CAC<strong>~$7</strong></span>
        <span>LTV:CAC<strong>~3.8x</strong></span>
      </div>
    </section>
  );
}

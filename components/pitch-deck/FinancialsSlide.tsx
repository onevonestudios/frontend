import styles from "./deck.module.css";
import css from "./economics.module.css";

const revenue = [
  ["Year 1", "$54k", "$0", "$54k"],
  ["Year 2", "$315k", "$135k", "$450k"],
  ["Year 3", "$1.8M", "$1.4M", "$3.2M"],
  ["Year 5", "$10.8M", "$17.2M", "$28M"],
  ["Year 10", "$81M", "$242M", "$323M"],
];

const projections = [
  ["Players", "1,000", "10,000", "200,000", "1,500,000"],
  ["Console", "1,000", "7,000", "40,000", "200,000"],
  ["Mobile", "0", "3,000", "160,000", "1,300,000"],
  ["Revenue / player", "$54", "$45", "$140", "$215"],
  ["Gross margin*", "92%", "90%", "85%", "80%"],
  ["Net margin", "Negative", "Negative", "−21%", "+10%"],
  ["Total raised", "Bootstrap", "$1M", "$5M", "$35M"],
  ["Implied value", "$1–2M pre", "$6–8M post", "$40–60M", "$250–500M"],
];

function Ledger({ title, headers, rows }: { title: string; headers: string[]; rows: string[][] }) {
  return (
    <table className={css.ledger}>
      <caption className={css.label}>{title}</caption>
      <thead>
        <tr>{headers.map(label => <th key={label} scope="col">{label}</th>)}</tr>
      </thead>
      <tbody>
        {rows.map(([metric, ...values]) => (
          <tr key={metric}>
            <th scope="row">{metric}</th>
            {values.map((value, index) => <td key={headers[index + 1]}>{value}</td>)}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export function FinancialsSlide() {
  return (
    <section className={styles.slide}>
      <h2>Mobile volume. Console premium<span className={css.dot}>.</span></h2>
      <div className={`${css.columns} ${css.forecast}`}>
        <div>
          <Ledger title="Projected revenue · USD" headers={["Period", "Console", "Mobile", "Total"]} rows={revenue} />
          <div className={css.notes}>
            <p>Years 1–2 assume entry fees only. Year 5 adds marketplace and spectator revenue. Year 10 assumes a mature economy.</p>
            <p>Year 5 and 10 revenue per player depends on marketplace, spectator and B2B adoption.</p>
          </div>
        </div>
        <div>
          <Ledger title="Player and funding projections" headers={["Metric", "Year 1", "Year 2", "Year 5", "Year 10"]} rows={projections} />
          <div className={css.notes}>
            <p>Year 2: seed + ~$0.75M prior. Year 5: Series A. Year 10: Series B.</p>
            <p>* Platform share of entry fees less payments and streaming. Excludes pass-through prizes, CAC, operating costs and compliance.</p>
          </div>
        </div>
      </div>
      <div className={css.strip}>
        <p>Year 10 revenue projection<br />Illustrative model</p>
        <span>All streams<strong>$323M</strong></span>
        <span>Entry fees alone<strong>~30–40% of target</strong></span>
      </div>
    </section>
  );
}

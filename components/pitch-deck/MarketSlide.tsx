import styles from "./deck.module.css";
import s from "./market.module.css";

const regions = [
  { name: "Africa", years: "1–2", population: "1.4B · ~349M gamers", mobile: 90 },
  { name: "Southeast Asia", years: "2–3", population: "~680M", mobile: 85 },
  { name: "Latin America", years: "3–4", population: "~650M", mobile: 75 },
];

export function MarketSlide() {
  return (
    <section className={styles.slide}>
      <header className={s.heading}>
        <p>Market size / Priority regions</p>
        <h2>Most of the field plays on mobile<span>.</span></h2>
      </header>
      <div className={s.market}>
        <div>
          <strong className={s.total}>~10M</strong>
          <h3>Estimated serviceable market</h3>
          <p>We estimate how many FC players would pay to compete, out of a wider global audience of 500M+ competitive sports gamers.</p>
        </div>
        <figure>
          <figcaption>Estimated players by platform · USD spend assumptions</figcaption>
          <div className={s.split}>
            <strong>~7M <small>FC Mobile</small></strong>
            <strong>~3M <small>Console / PC</small></strong>
          </div>
          <div className={s.basis}><b>$5–25</b> From ~50M monthly active FC Mobile players</div>
          <div className={s.basis}><b>$10–100</b> From ~15M competitive FC 1v1 players on console and PC</div>
        </figure>
      </div>
      <figure className={s.regions}>
        <figcaption>Planned rollout · Population and estimated device mix</figcaption>
        {regions.map(({ name, years, population, mobile }) => (
          <div key={name} className={s.region}>
            <span>Years {years}</span>
            <b>{name}</b>
            <span>{population}</span>
            <div className={s.track}><div style={{ width: `${mobile}%` }} /></div>
            <span>{mobile}% mobile · {100 - mobile}% console</span>
          </div>
        ))}
      </figure>
      <p className={s.note}>Internal estimates based on EA Q2 FY24 earnings, EA SPORTS FC Mobile (Sept 2023), Carry1st × Newzoo Africa Games Report (2024) and Newzoo Global Games Market (2024).</p>
    </section>
  );
}

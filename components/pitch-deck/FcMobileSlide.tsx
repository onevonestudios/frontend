import { ArrowUpRight, Shirt, Trophy } from "lucide-react";
import styles from "./deck.module.css";
import s from "./kickoff.module.css";

export function FcMobileSlide() {
  return (
    <section className={styles.slide}>
      <div className={s.mobile}>
        <div>
          <h2>FC Mobile<span>.</span><br />A fresh table every day<span>.</span></h2>
          <p>Players can compete today without waiting for a new league season.</p>
          <dl>
            <div><dt>Day pass</dt><dd>Activate a pass, find an opponent and play a 1v1 match.</dd></div>
            <div><dt>Daily prizes</dt><dd>Verified results count toward today’s standings. Top qualifying players win prizes.</dd></div>
            <div><dt>Monthly prizes</dt><dd>Players who meet the minimum number of pass days also compete for monthly prizes.</dd></div>
          </dl>
          <a href="https://mobile.onevonestudios.com/">Explore FC Mobile <ArrowUpRight size={18} /></a>
        </div>
        <div className={s.studio}>
          <div className={s.phone}>
            <strong>FC Mobile <Trophy size={19} /></strong>
            <div className={s.display}>
              <small>Verified result</small>
              <div><Shirt fill="#baf4e8" /> 2 : 1 <Shirt fill="#e3d8ff" /></div>
              <b>+3 pts</b>
            </div>
            <strong>Today <span>Pts</span></strong>
            {["Rivals FC", "You", "United"].map((name, i) => (
              <div key={name} className={s.result}><span>{i + 1}</span>{name}<b>{12 - 3 * i}</b></div>
            ))}
          </div>
          <small>Illustrative standings · Win +3 / Draw +1</small>
        </div>
      </div>
    </section>
  );
}

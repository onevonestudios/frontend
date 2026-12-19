import { ArrowUpRight } from "lucide-react";
import styles from "./deck.module.css";
import finale from "./finale.module.css";

export function ClosingSlide() {
  return (
    <section className={styles.slide}>
      <div className={finale.close}>
        <header className={finale.heading}>
          <p className={finale.label}>OnevOne Studios / Competitive 1v1 football</p>
          <h2>Every match<br />matters<span>.</span></h2>
          <p className={finale.pitch}>
            From London to Lagos, players enter console leagues and FC Mobile
            competitions for a chance to win cash prizes.
          </p>
        </header>

        <address className={finale.contact}>
          <p className={finale.label}>Back the next season</p>
          <strong>Chidi Nkwocha</strong>
          <p>Co-founder &amp; CEO</p>
          <a href="mailto:chidi@onevonestudios.com">chidi@onevonestudios.com</a>
          <a href="https://onevonestudios.com" target="_blank" rel="noopener noreferrer">
            onevonestudios.com
          </a>
          <a className={finale.cta} href="mailto:chidi@onevonestudios.com">
            Start the conversation <ArrowUpRight aria-hidden="true" />
          </a>
        </address>
      </div>

      <dl className={finale.metrics}>
        <div>
          <dt className={finale.label}>Raise · USD</dt>
          <dd>$500k–$1M</dd>
        </div>
        <div>
          <dt className={finale.label}>Year 1 revenue target</dt>
          <dd>$54k</dd>
        </div>
        <div>
          <dt className={finale.label}>Long-term valuation target</dt>
          <dd>$250M–$500M</dd>
        </div>
      </dl>
    </section>
  );
}

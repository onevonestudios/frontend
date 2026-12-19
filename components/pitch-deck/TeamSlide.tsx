import { ArrowUpRight } from "lucide-react";
import styles from "./deck.module.css";
import finale from "./finale.module.css";

const recruitment = [
  {
    title: "Advisory targets",
    roles: [
      ["Esports / publisher operator", "Player operations and tournament integrity"],
      ["Payments / wallet expert", "Cross-border payouts, compliance and fraud prevention"],
      ["Community / growth lead", "Football gaming audiences in Africa and Southeast Asia"],
    ],
  },
  {
    title: "Immediate hires · post-funding",
    roles: [
      ["Operations Lead", "Season schedules, disputes and player support"],
      ["Community Manager", "Player retention, social channels and local events"],
      ["Partnerships Lead", "Sponsorships, brand partnerships and B2B deals"],
    ],
  },
];

export function TeamSlide() {
  return (
    <section className={styles.slide}>
      <header className={finale.heading}>
        <p className={finale.label}>Squad sheet / OnevOne Studios</p>
        <h2>Founder-led<span>.</span></h2>
      </header>

      <div className={finale.lineup}>
        <div className={finale.founder}>
          <span aria-hidden="true">01</span>
          <div>
            <p className={finale.label}>Co-founder &amp; CEO</p>
            <h3>
              <a href="https://www.linkedin.com/in/chidi-nkwocha/" target="_blank" rel="noopener noreferrer">
                Chidi Nkwocha <ArrowUpRight aria-hidden="true" />
              </a>
            </h3>
          </div>
        </div>
        <div className={finale.founder}>
          <span aria-hidden="true">02</span>
          <div>
            <p className={finale.label}>Co-founder &amp; CTO</p>
            <h3>Christopher Okokon Ntuk</h3>
          </div>
        </div>
        <p className={finale.record}>
          <strong>Founder experience</strong> Three-time CTO and founding engineer at 54gene
          ($170M Series B valuation). MBA in advanced AI and automation.
        </p>
      </div>

      <div className={finale.recruitment}>
        {recruitment.map(({ title, roles }) => (
          <div key={title}>
            <h3 className={finale.label}>{title}</h3>
            <dl>
              {roles.map(([role, remit]) => (
                <div key={role}>
                  <dt>{role}</dt>
                  <dd>{remit}</dd>
                </div>
              ))}
            </dl>
          </div>
        ))}
      </div>
    </section>
  );
}

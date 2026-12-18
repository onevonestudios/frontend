import { format } from "date-fns";
import { AlertTriangle, CheckCircle2, ShieldCheck } from "lucide-react";
import type { ReputationDto, ReputationHistoryItem } from "@/lib/redux/features/reputation/reputationApiSlice";
import s from "./trust.module.css";

export function TrustPass({ reputation: rep }: { reputation: ReputationDto }) {
  return (
    <section aria-label="Reputation" className={s.pass}>
      <dl className={s.record}>
        <div>
          <dt>Current score</dt>
          <dd>{rep.reputationScore} <small>/ 1,000</small></dd>
          <progress aria-label="Trust score" max={1000} value={rep.reputationScore} />
        </div>
        <div><dt>Verified matches</dt><dd>{rep.verifiedMatchesCount}</dd></div>
        <div><dt>Flagged matches</dt><dd>{rep.flaggedMatchesCount}</dd></div>
      </dl>
      <div className={s.tier} data-tier={rep.tier}>
        <ShieldCheck size={40} aria-hidden />
        <div>
          <h2>{rep.tier.toLowerCase()} tier</h2>
          <p>{rep.benefits}</p>
          <ul>
            {rep.proofReduction && <li><CheckCircle2 size={16} />Reduced proof</li>}
            {rep.challengeExempt && <li><CheckCircle2 size={16} />Challenge exempt</li>}
            {rep.mandatoryReview && <li><AlertTriangle size={16} />All matches reviewed</li>}
          </ul>
        </div>
      </div>
    </section>
  );
}

export function TrustActivity({ items, loading, retry }: {
  items?: ReputationHistoryItem[]; loading: boolean; retry?: () => void;
}) {
  return (
    <section className={s.activity}>
      <h2>Recent activity<span>.</span></h2>
      {loading ? <p role="status">Loading activity…</p>
        : retry ? <p role="alert">Couldn’t load activity. <button onClick={() => retry()} className="underline">Try again</button></p>
        : !items?.length ? <p>No reputation changes yet.</p>
        : <table aria-label="Recent trust score changes">
          <thead><tr><th>Event</th><th>Change</th><th>Score</th></tr></thead>
          <tbody>
            {items.map(({ id, event, scoreDelta, scoreAfter, createdAt }) => (
              <tr key={id}>
                <th scope="row">
                  {event.replaceAll("_", " ").toLowerCase()}
                  <time dateTime={createdAt}>{format(new Date(createdAt), "MMM d, yyyy · HH:mm")}</time>
                </th>
                <td><span data-sign={Math.sign(scoreDelta)}>{scoreDelta > 0 ? "+" : ""}{scoreDelta}</span></td>
                <td>{scoreAfter}</td>
              </tr>
            ))}
          </tbody>
        </table>}
    </section>
  );
}

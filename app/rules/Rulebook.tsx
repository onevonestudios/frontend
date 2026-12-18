"use client";

import Link from "next/link";
import { ArrowUpRight, Search } from "lucide-react";
import s from "@/components/landing/publicPage.module.css";

const groups = [
  {
    id: "rules", title: "Disconnection",
    rows: [
      ["Under 5 minutes", "Start an immediate rematch with the score reset to 0–0."],
      ["Over 75 minutes", "The current score stands as the final result."],
    ],
  },
  {
    id: "disputes", title: "Reporting disputes",
    rows: [
      ["Filing window", "File your dispute within 15 minutes of the end of the match."],
      ["Resolution time", "Standard admin review takes a maximum of 48 hours."],
    ],
  },
  {
    id: "anticheat", title: "Anti-cheat verification",
    rows: [
      ["Server check", "EA server logs are checked automatically."],
      ["VOD review", "Reviewers compare mandatory match recordings with server logs to check for aim-assist anomalies, macro usage and connection tampering."],
      ["Validation", "The match result is confirmed after review."],
    ],
  },
  {
    id: "streaming", title: "Stream requirements",
    rows: [
      ["Bitrate & Quality", "Min: 720p60fps at 4500kbps"],
      ["Overlays", "Must show controller input overlay"],
      ["VOD Retention", "VODs must be public for 14 days"],
      ["No Private Streams", "Streams must be public and linkable"],
    ],
  },
  {
    id: "penalties", title: "Penalty ladder",
    rows: [
      ["First Offense", "Formal Warning Issued"],
      ["Repeat Infraction", "Point Deduction (-150 pts)"],
      ["Cheating / Abuse", "Seasonal Ban (Current Season)"],
      ["Severe Violation", "Lifetime Platform Ban"],
    ],
  },
];

export function Rulebook({ query, onChange }: { query: string; onChange: (value: string) => void }) {
  const term = query.trim().toLowerCase();
  const results = groups.filter(group =>
    [group.title, ...group.rows.flat()].some(text => text.toLowerCase().includes(term))
  );
  return (
    <div className={s.split}>
      <aside className={s.rail}>
        <label className="mb-4 flex items-center gap-3 rounded-full border border-slate-300 px-4 focus-within:border-teal-600">
          <Search size={18} />
          <input type="search" value={query} onChange={event => onChange(event.target.value)}
            className="h-12 min-w-0 flex-1 outline-none" placeholder="Search rules" aria-label="Search rules" />
        </label>
        <nav aria-label="Rule topics">
          {results.map(({ id, title }) => <a key={id} href={`#${id}`}>{title}</a>)}
        </nav>
        <Link href="/support">Contact support <ArrowUpRight size={16} /></Link>
      </aside>
      <div className={s.article}>
        {!results.length && (
          <div className={s.empty} role="status">
            <h2>No matching rules</h2>
            <button className="font-semibold underline" onClick={() => onChange("")}>Clear search</button>
          </div>
        )}
        {results.map(({ id, title, rows }) => (
          <section id={id} key={id} className="first:!pt-0">
            <h2>{title}</h2>
            <dl>
              {rows.map(([label, description], index) => (
                <div className={s.row} key={label}>
                  <dt className="font-semibold">
                    {id === "penalties" && <span className="mr-2 text-xs text-teal-700">Level {index + 1}</span>}
                    {label}
                  </dt>
                  <dd className="leading-relaxed text-slate-600">{description}</dd>
                </div>
              ))}
            </dl>
          </section>
        ))}
      </div>
    </div>
  );
}

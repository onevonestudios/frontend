import type { ReactNode } from "react";
import s from "./console.module.css";

const pages = {
  profile: ["Account", "My profile", "Manage your player details, platforms and security."],
  memberships: ["Competitions", "My leagues", "Check your fixtures, results and match rooms."],
  discovery: ["Competitions", "Discover leagues", "Compare prizes, entry fees and available places."],
  stats: ["Performance", "My stats", "Your career record, achievements and head-to-head results."],
  wallet: ["Account", "My wallet", "Buy coins, request a withdrawal or check your payment history."],
};

export function ConsoleHeading({ page, children }: { page: keyof typeof pages; children?: ReactNode }) {
  const [category, title, detail] = pages[page];
  return (
    <div className={s.heading}>
      <div>
        <p>{category}</p>
        <h1>{title}<span className="text-primary">.</span></h1>
        <p>{detail}</p>
      </div>
      {children}
    </div>
  );
}

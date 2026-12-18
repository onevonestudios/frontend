import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import PublicPage from "./PublicPage";
import s from "./publicPage.module.css";

type Section = { id: string; title: string; content: string };

export default function PolicyDocument({ page, sections, updated, introduction, notice }: {
  page: "terms" | "privacy";
  sections: Section[];
  updated: string;
  introduction: string;
  notice: string;
}) {
  const privacy = page === "privacy";
  return (
    <PublicPage page={page} intro={`Last updated: ${updated}`}>
      <div className={s.split}>
        <nav className={s.rail} aria-label="Document contents">
          <div className="mb-3 text-xs font-bold uppercase tracking-widest">Contents</div>
          {sections.map(({ id, title }, index) => (
            <a key={id} href={`#${id}`}>
              <span>{String(index + 1).padStart(2, "0")}</span>{title.replace(/^\d+\.\s*/, "")}
            </a>
          ))}
        </nav>
        <article className={s.article}>
          <p className="text-lg">{introduction}</p>
          {sections.map(({ id, title, content }) => (
            <section key={id} id={id}>
              <h2>{title}</h2>
              <p>{content}</p>
            </section>
          ))}
          <p className="my-8 border-l-4 border-primary pl-5 text-sm">{notice}</p>
          <div className="flex flex-wrap gap-6 text-sm font-semibold">
            <Link className="flex items-center gap-2" href={privacy ? "/terms" : "/privacy"}>
              {privacy ? "Terms of service" : "Privacy policy"} <ArrowUpRight size={16} />
            </Link>
            <Link className="flex items-center gap-2" href={privacy ? "mailto:legal@onevonestudios.com" : "/support"}>
              {privacy ? "Contact legal" : "Contact support"} <ArrowUpRight size={16} />
            </Link>
          </div>
        </article>
      </div>
    </PublicPage>
  );
}

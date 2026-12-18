"use client";

import { useEffect, useState, type ReactNode } from "react";
import guide from "./guide.module.css";

type Topic = { id: string; label: string; icon: ReactNode };

export function currentTopic(tops: number[]) {
  const next = tops.findIndex(top => top > 130);
  return next === -1 ? tops.length - 1 : Math.max(0, next - 1);
}

export default function GuideIndex({ items }: { items: Topic[] }) {
  const [active, setActive] = useState(0);

  useEffect(() => {
    const sections = items.map(({ id }) => document.getElementById(id));
    const update = () => setActive(currentTopic(sections.map(section =>
      section?.getBoundingClientRect().top ?? Infinity
    )));
    const observer = new ResizeObserver(update);
    sections.forEach(section => { if (section) observer.observe(section); });
    window.addEventListener("scroll", update, { passive: true });
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", update);
    };
  }, [items]);

  return (
    <nav className={guide.index} aria-label="Jump to a step">
      <p>Contents <span>0{active + 1} / 0{items.length}</span></p>
      {items.map(({ id, label, icon }, i) => (
        <a key={id} href={`#${id}`} aria-current={i === active ? "location" : undefined}>
          {icon}{label}
        </a>
      ))}
    </nav>
  );
}

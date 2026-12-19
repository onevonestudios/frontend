"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { ArrowLeft, ArrowRight, ChevronDown } from "lucide-react";
import s from "./deck.module.css";

export function PitchReader({ names, children }: { names: string[]; children: ReactNode }) {
  const viewport = useRef<HTMLElement>(null);
  const [current, setCurrent] = useState(0);
  const last = names.length - 1;

  function go(index: number) {
    viewport.current?.children[index]?.scrollIntoView({ block: "start" });
  }

  useEffect(() => {
    const deck = viewport.current!;
    function track() {
      const middle = deck.getBoundingClientRect().top + deck.clientHeight / 2;
      const index = Array.from(deck.children).findIndex(slide => slide.getBoundingClientRect().bottom > middle);
      if (index !== -1) setCurrent(index);
    }
    track();
    deck.addEventListener("scroll", track, { passive: true });
    window.addEventListener("resize", track);
    return () => {
      deck.removeEventListener("scroll", track);
      window.removeEventListener("resize", track);
    };
  }, []);

  useEffect(() => {
    function navigate(event: KeyboardEvent) {
      if (event.altKey || event.ctrlKey || event.metaKey || event.target instanceof HTMLSelectElement) return;
      if (event.key === "ArrowRight") go(current + 1);
      if (event.key === "ArrowLeft") go(current - 1);
    }
    window.addEventListener("keydown", navigate);
    return () => window.removeEventListener("keydown", navigate);
  }, [current]);

  return (
    <>
      <main ref={viewport} className={`${s.deck} ${s.reader}`} aria-label="Investor pitch deck">{children}</main>
      <nav className={s.controls} aria-label="Slide navigation">
        <button type="button" aria-label="Previous slide" disabled={!current} onClick={() => go(current - 1)}><ArrowLeft /></button>
        <label>
          <select aria-label="Jump to slide" value={current} onChange={event => go(Number(event.target.value))}>
            {names.map((name, i) => <option key={name} value={i}>{i + 1}. {name}</option>)}
          </select>
          <ChevronDown size={16} />
        </label>
        <span aria-live="polite">{current + 1} / {names.length}</span>
        <button type="button" aria-label="Next slide" disabled={current === last} onClick={() => go(current + 1)}><ArrowRight /></button>
      </nav>
    </>
  );
}

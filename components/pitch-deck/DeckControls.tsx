"use client";

import { useCallback, useEffect, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import styles from "./deck.module.css";

export function moveSlide(current: number, direction: number, total: number) {
  return Math.max(0, Math.min(current + direction, total - 1));
}

export function useDeck(total: number) {
  const [{ currentSlide, direction }, setSlide] = useState({ currentSlide: 0, direction: 0 });

  const move = useCallback((direction: number) => {
    setSlide(state => ({
      currentSlide: moveSlide(state.currentSlide, direction, total),
      direction,
    }));
  }, [total]);

  useEffect(() => {
    function navigate(event: KeyboardEvent) {
      if (event.altKey || event.ctrlKey || event.metaKey) return;
      if (event.target instanceof Element && event.target.closest("button, a") &&
        (event.key === " " || event.key === "Enter")) return;
      const step = ["ArrowRight", " ", "Enter"].includes(event.key) ? 1
        : ["ArrowLeft", "Backspace"].includes(event.key) ? -1 : 0;
      if (!step) return;
      event.preventDefault();
      move(step);
    }
    window.addEventListener("keydown", navigate);
    return () => window.removeEventListener("keydown", navigate);
  }, [move]);

  return {
    currentSlide, direction,
    nextSlide: () => move(1),
    prevSlide: () => move(-1),
    restart: () => setSlide({ currentSlide: 0, direction: -1 }),
  };
}

interface DeckControlsProps {
  current: number;
  total: number;
  previous: () => void;
  next: () => void;
}

export function DeckControls({ current, total, previous, next }: DeckControlsProps) {
  return (
    <nav aria-label="Slide navigation" className="absolute inset-x-0 bottom-0 z-50 flex items-center justify-between border-t border-dashed bg-white px-4 pt-4 pb-[max(1rem,env(safe-area-inset-bottom))] md:px-8 print:hidden">
      <span aria-live="polite" className={styles.ticket}>Slide {current + 1} / {total}</span>
      <div className="flex gap-2">
        <button type="button" aria-label="Previous slide" onClick={previous} disabled={current === 0}
          className="grid size-12 place-items-center rounded-full border hover:bg-violet-100 disabled:opacity-30">
          <ChevronLeft />
        </button>
        <button type="button" aria-label="Next slide" onClick={next} disabled={current === total - 1}
          className="grid size-12 place-items-center rounded-full bg-[#101d30] text-white hover:bg-teal-800 disabled:opacity-30">
          <ChevronRight />
        </button>
      </div>
    </nav>
  );
}

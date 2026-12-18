"use client";

import { useEffect, useRef } from "react";
import { projectBall, sceneProgress } from "./football";
import styles from "./story.module.css";

const initial = projectBall(0);

export default function MatchBall() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ball = ref.current!;
    const story = ball.closest("main")!;
    const scenes = Array.from(story.querySelectorAll<HTMLElement>("[data-scene]"));
    const targets = scenes.map(scene => scene.querySelector<HTMLElement>("[data-ball]")!);
    const paths = ball.querySelectorAll<SVGPathElement>("[data-panel]");
    const mark = ball.querySelector("text")!;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let lastAngle = -1;

    function draw() {
      frame = 0;
      const bounds = scenes.map(scene => scene.getBoundingClientRect());
      const focus = (window.innerHeight + 80) / 2;
      const progress = motion.matches ? 0 : sceneProgress(
        bounds.map(rect => rect.top + rect.height / 2), focus,
      );
      const index = Math.floor(progress);
      const fraction = progress - index;
      const origin = targets[0].getBoundingClientRect();
      if (!origin.width) return;
      const from = targets[index].getBoundingClientRect();
      const to = (targets[index + 1] ?? targets[index]).getBoundingClientRect();
      const mix = (a: number, b: number) => a + (b - a) * fraction;
      const size = mix(from.width, to.width);
      const x = mix(from.left, to.left) - origin.left + (size - origin.width) / 2;
      const y = mix(from.top, to.top) - origin.top + (size - origin.width) / 2;
      ball.style.transform = `translate3d(${x}px,${y}px,0) scale(${size / origin.width})`;
      const angle = Math.round(progress * 180) * Math.PI / 180;
      if (angle !== lastAngle) {
        lastAngle = angle;
        projectBall(angle).forEach((d, i) => paths[i].setAttribute("d", d));
        mark.setAttribute("transform", `translate(${100 * Math.sin(angle)} 0) scale(${Math.cos(angle)} 1)`);
        mark.setAttribute("opacity", String(Math.max(0, Math.min(1, (Math.cos(angle) - .45) * 4))));
      }
    }

    function schedule() {
      if (!frame) frame = requestAnimationFrame(draw);
    }
    const observer = new ResizeObserver(schedule);
    scenes.forEach(scene => observer.observe(scene));
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    motion.addEventListener("change", schedule);
    draw();
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      motion.removeEventListener("change", schedule);
    };
  }, []);

  return (
    <div ref={ref} className={styles.ball} aria-hidden="true">
      <svg viewBox="-100 -100 200 200">
        <defs>
          <radialGradient id="leather" cx=".32" cy=".23" r=".8">
            <stop stopColor="white" stopOpacity=".43" />
            <stop offset=".44" stopColor="white" stopOpacity="0" />
            <stop offset=".74" stopColor="#213052" stopOpacity=".12" />
            <stop offset=".94" stopColor="#101d34" stopOpacity=".6" />
            <stop offset="1" stopColor="#63778a" stopOpacity=".32" />
          </radialGradient>
          <pattern id="grain" width="1.5" height="1.5" patternUnits="userSpaceOnUse">
            <circle r=".42" cx=".75" cy=".75" fill="currentColor" opacity=".16" />
          </pattern>
          <clipPath id="sphere"><circle r="100" /></clipPath>
        </defs>
        <g clipPath="url(#sphere)">
          <circle r="100" fill="white" />
          <g transform="rotate(-16)" stroke="#8494a2" strokeWidth=".75" strokeLinejoin="round">
            {initial.map((path, i) => (
              <path key={i} data-panel="" d={path}
                fill={i >= 12 ? "none" : i % 3 === 1 ? "hsl(var(--primary))" : i === 5 ? "hsl(var(--accent-purple))" : "currentColor"} />
            ))}
            <text textAnchor="middle" y="3" fill="white" stroke="none" fontSize="10" fontWeight="800" letterSpacing="-.6">oneVone</text>
          </g>
          <circle r="100" fill="url(#grain)" />
          <circle r="100" fill="url(#leather)" />
        </g>
      </svg>
    </div>
  );
}

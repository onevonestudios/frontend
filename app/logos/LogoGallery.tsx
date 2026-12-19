"use client";

import { useState } from "react";
import { Check, Download, Gamepad2, Smartphone } from "lucide-react";
import { Artwork, concepts, variations } from "./Artwork";

const modes = [
  { label: "Console", Icon: Gamepad2 },
  { label: "Mobile", Icon: Smartphone },
] as const;

function download(svg: SVGElement, name: string) {
  const file = svg.cloneNode(true) as SVGElement;
  const [, , width, height] = svg.getAttribute("viewBox")!.split(" ");
  file.setAttribute("width", width);
  file.setAttribute("height", height);
  const url = URL.createObjectURL(new Blob([file.outerHTML], { type: "image/svg+xml" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = `onevone-${name.toLowerCase().replace(" ", "-")}.svg`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function LogoGallery() {
  const [mobile, setMobile] = useState(false);
  const [originals, setOriginals] = useState(false);
  const [choice, setChoice] = useState<string | null>(null);
  return (
    <main className="min-h-screen bg-[#f8fafc] px-4 py-8 font-sans text-[#1f2937] sm:px-8 lg:py-12">
      <div className="mx-auto max-w-[1120px]">
        <header className="mb-7 flex flex-wrap items-end justify-between gap-5">
          <div>
            <p className="mb-2 text-sm font-bold tracking-tight">one<span className="text-[#008970]">V</span>one Studios</p>
            <h1 className="text-4xl font-black leading-none tracking-[-0.06em] sm:text-5xl">{originals ? "Original concepts" : "Co-op variations"}</h1>
            <button className="mt-3 min-h-10 text-sm font-semibold text-teal-800 underline underline-offset-4 hover:text-teal-950"
              onClick={() => setOriginals(!originals)}>
              {originals ? "View Co-op variations" : "Compare with the originals"}
            </button>
          </div>
          <div role="group" aria-label="Preview format" className="flex rounded-full border border-slate-200 bg-white p-1">
            {modes.map(({ label, Icon }) => {
              const isMobile = label === "Mobile";
              return (
                <button key={label} aria-pressed={mobile === isMobile} onClick={() => setMobile(isMobile)}
                  className="flex min-h-11 items-center gap-2 rounded-full px-5 text-sm font-semibold hover:bg-slate-100 focus-visible:outline-teal-700 aria-pressed:bg-slate-800 aria-pressed:text-white">
                  <Icon size={18} />{label}
                </button>
              );
            })}
          </div>
        </header>
        <div className="grid gap-5 md:grid-cols-2">
          {(originals ? concepts.slice(variations.length) : variations).map(concept => {
            const { name, surface, detail } = concept;
            const selected = choice === name;
            return (
              <article key={name} className={`overflow-hidden rounded-[28px] bg-white ring-inset ${selected ? "ring-2 ring-teal-700" : "ring-1 ring-slate-200"}`}>
                <button aria-label={`Choose ${name}`} aria-pressed={selected} onClick={() => setChoice(selected ? null : name)}
                  style={{ backgroundColor: mobile ? "#ffffff" : surface }}
                  className="group relative m-[3px] flex h-[clamp(180px,17vw,246px)] w-[calc(100%-6px)] items-center justify-center rounded-t-[25px] focus-visible:outline-offset-[-4px] focus-visible:outline-teal-700">
                  <span className={mobile ? "flex items-center gap-6" : "w-[76%] max-w-[380px] motion-safe:transition-transform motion-safe:group-hover:scale-105"}>
                    {mobile ? [112, 48, 24].map(size => (
                      <span key={size} style={{ width: size }}><Artwork concept={concept} icon /></span>
                    )) : <Artwork concept={concept} />}
                  </span>
                  <span className="absolute right-4 top-4 grid size-7 place-items-center rounded-full border border-slate-300 bg-white text-slate-800 group-aria-pressed:border-teal-700 group-aria-pressed:bg-[#00d1a7]">
                    {selected && <Check size={17} strokeWidth={3} />}
                  </span>
                </button>
                <div className="flex items-center justify-between gap-3 px-5 py-4">
                  <div>
                    <h2 className="text-lg font-bold tracking-tight">{name}</h2>
                    <p className="text-sm text-slate-600">{detail}</p>
                  </div>
                  <button aria-label={`Download ${name} ${mobile ? "icon" : "wordmark"} SVG`}
                    className="flex min-h-11 items-center gap-2 rounded-full bg-slate-100 px-4 text-xs font-bold hover:bg-slate-200 focus-visible:outline-teal-700"
                    onClick={event => {
                      const svg = event.currentTarget.closest("article")?.querySelector<SVGElement>("svg[role=img]");
                      if (svg) download(svg, `${name}-${mobile ? "icon" : "wordmark"}`);
                    }}>
                    <Download size={16} /> SVG
                  </button>
                </div>
              </article>
            );
          })}
        </div>
        <p role="status" className="mt-6 text-center text-sm text-slate-600">
          {choice ? `Your pick: ${choice}. Switch views to compare it across platforms.` : "Select a logo to mark your favourite. This won’t change the live brand."}
        </p>
      </div>
    </main>
  );
}

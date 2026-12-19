const slate = "#1f2937";
const teal = "#00d1a7";

const coOp = { surface: slate, ink: "#ffffff", accent: teal } as const;

export const coOpSplit = { ...coOp, name: "Co-op Split", detail: "A sharp V divides the two grips." } as const;

export const variations = [
  coOpSplit,
  { ...coOp, name: "Co-op Loop", detail: "Two continuous loops meet at centre court." },
  { ...coOp, name: "Co-op Arcade", detail: "An eight-bit controller with stepped edges." },
  { ...coOp, name: "Co-op Duo", detail: "Two players form the controller’s silhouette." },
] as const;

export const concepts = [
  ...variations,
  { name: "Face Off", surface: "#bef3e8", ink: slate, accent: "#008970", detail: "Mirrored ones frame a victory V." },
  { ...coOp, name: "Co-op", detail: "Two players share one controller." },
  { name: "Orbit", surface: "#eadbff", ink: "#291744", accent: "#803fd1", detail: "A play button in a tilted O." },
  { name: "Crown", surface: "#ffcec5", ink: slate, accent: "#c33b25", detail: "A championship crest with a rising star." },
] as const;

type Concept = (typeof concepts)[number];

function Controls({ light = false }: { light?: boolean }) {
  return <g fill={light ? "#ffffff" : slate}>
    <path d="M21 35h6v6h6v6h-6v6h-6v-6h-6v-6h6z" />
    <circle cx="73" cy="48" r="4" /><circle cx="81" cy="40" r="4" />
  </g>;
}

// All marks share a 100-unit canvas, including the small app previews.
function SymbolMark({ name, accent, light }: Concept & { light?: boolean }) {
  switch (name) {
    case "Co-op Split":
      return <>
        <path d="M25 19h6l16 44H35L19 80C11 88 0 81 2 69l7-35q3-15 16-15Z" />
        <path fill={accent} d="M75 19h-6L53 63h12l16 17c8 8 19 1 17-11l-7-35q-3-15-16-15Z" />
        <path fill={accent} d="M37 19h10l3 10 3-10h10L50 55z" />
        <Controls light={light} />
      </>;
    case "Co-op Loop":
      return <>
        <g fill="none" strokeWidth="10" strokeLinecap="round">
          <path stroke="currentColor" d="M55 58 38 36C26 20 6 30 6 50s20 30 32 14l4-5" />
          <path stroke={accent} d="m45 42 17 22c12 16 32 6 32-14S74 20 62 36l-4 5" />
        </g>
        <path d="M21 42h5v6h5v5h-5v5h-5v-5h-5v-5h5z" />
        <g fill={accent}><circle cx="73" cy="54" r="3.8"/><circle cx="81" cy="46" r="3.8"/></g>
      </>;
    case "Co-op Arcade":
      return <>
        <path d="M2 80V38h6V26h6v-6h24v12h6v12h6v18H32v6h-6v6h-6v6z" />
        <path fill={accent} d="M98 80V38h-6V26h-6v-6H62v12h-6v12h-6v18h18v6h6v6h6v6z" />
        <path fill={slate} d="M20 34h7v7h7v7h-7v7h-7v-7h-7v-7h7zM68 46h8v8h-8zM78 36h8v8h-8z" />
      </>;
    case "Co-op Duo":
      return <>
        <path d="M29 32c10 0 14 9 18 19l-9 15L21 82C11 91-1 84 3 70l7-23q4-15 19-15Z"/>
        <path fill={accent} d="M71 32c-10 0-14 9-18 19l9 15 17 16c10 9 22 2 18-12l-7-23Q86 32 71 32Z"/>
        <circle cx="32" cy="18" r="10" />
        <circle cx="68" cy="18" r="10" fill={accent} />
        <g transform="translate(0 9)"><Controls /></g>
      </>;
    case "Face Off":
      return <>
        <path d="M4 27 24 13h12L19 87H1l12-51-12 8zM96 27 76 13H64l17 74h18L87 36l12 8z" />
        <path fill={accent} d="M29 49h15l6 16 6-16h15L56 87H44zM42 13h16l4 28H38z" fillRule="evenodd" />
        <path fill={slate} d="M46 22h8l-4 10z" />
      </>;
    case "Co-op":
      return <>
        <path d="M48 21H30C17 21 11 29 8 43L3 68c-3 15 12 21 22 11l13-14h10L35 44z" />
        <path fill={accent} d="M52 21h18c13 0 19 8 22 22l5 25c3 15-12 21-22 11L62 65H52l13-21z" />
        <path d="M42 44h16l-8 14z" />
        <Controls />
      </>;
    case "Orbit":
      return <g transform="rotate(-32 50 50)">
        <ellipse cx="50" cy="50" rx="45" ry="33" fill="none" stroke="currentColor" strokeWidth="13" strokeDasharray="186 65" strokeDashoffset="-20" />
        <circle cx="90" cy="35" r="8" fill={accent} />
        <path transform="rotate(32 50 50)" fill={accent} d="M40 32q0-4 4-2l27 17q4 3 0 6L44 70q-4 2-4-2z" />
      </g>;
    case "Crown":
      return <>
        <path d="M6 17 25 28v23l25 20 25-20V28l19-11v39L50 94 6 56z" />
        <path fill={accent} d="m50 4 8 18 20 2-15 14 4 20-17-10-17 10 4-20-15-14 20-2z" />
      </>;
  }
}

// Outlined lettering keeps the downloadable SVG independent of web fonts.
function Wordmark({ name, accent }: Concept) {
  const round = name.startsWith("Co-op") || name === "Orbit";
  return (
    <g fill="none" stroke="currentColor" strokeWidth="9" strokeLinecap={round ? "round" : "square"} strokeLinejoin={round ? "round" : "bevel"}>
      {[0, 150].map(x => (
        <g key={x} transform={`translate(${x} 0)`}>
          <circle cx="16" cy="28" r="14" />
          <path d="M42 41V16m0 11c0-17 25-18 25-1v15" />
          <path strokeWidth="8" d="M103 39c-12 8-26 1-26-11s11-17 20-13q8 3 8 13H78" />
        </g>
      ))}
      <path stroke={accent} strokeWidth="11" d="m112 5 16 37 16-37" />
      <g transform="translate(61 60) scale(1.35)" strokeWidth="2.4" strokeLinejoin="round">
        <path d="M8 1Q0-2 0 3q0 2 4 2t4 3q0 4-8 2M15 0h9m-4.5 0v11M32 0v7q0 4 4 4t4-4V0M49 0v11h3q6 0 6-5.5T52 0zM67 0v11M99 1q-8-3-8 2 0 2 4 2t4 3q0 4-8 2" />
        <ellipse cx="79" cy="5.5" rx="4.5" ry="5.5" />
      </g>
    </g>
  );
}

export function Artwork({ concept, icon = false, light = false }: { concept: Concept; icon?: boolean; light?: boolean }) {
  const { name, surface } = concept;
  const ink = light ? slate : concept.ink;
  const tilt = name === "Face Off" ? -10 : name === "Orbit" ? -6 : 0;
  return (
    <svg xmlns="http://www.w3.org/2000/svg" role="img" aria-label={`oneVone Studios — ${name}`}
      viewBox={icon ? "0 0 128 128" : "0 0 404 120"} color={ink} fill={ink} width="100%">
      {icon && <rect width="128" height="128" rx="31" fill={surface} />}
      <g transform={icon ? "translate(14 14)" : "translate(8 10)"}>
        <SymbolMark {...concept} light={light} />
      </g>
      {!icon && <g transform={`translate(133 22) skewX(${tilt})`}><Wordmark {...concept} /></g>}
    </svg>
  );
}

import { Logo } from "@/components/brand/Logo";

export function CoverSlide() {
  return (
    <section className="relative min-h-screen w-full flex flex-col items-center justify-center overflow-hidden bg-background snap-start shrink-0">
      {/* Subtle Geometric Football Pitch Background */}
      <div className="absolute inset-0 z-0 opacity-10 pointer-events-none flex items-center justify-center text-white">
        <svg
          width="100%"
          height="100%"
          viewBox="0 0 1200 800"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 -rotate-12 scale-[1.75]"
        >
          {/* Outer Pitch Boundary */}
          <rect
            x="100"
            y="100"
            width="1000"
            height="600"
            stroke="currentColor"
            strokeWidth="4"
          />
          {/* Half-way Line */}
          <line
            x1="600"
            y1="100"
            x2="600"
            y2="700"
            stroke="currentColor"
            strokeWidth="4"
          />
          {/* Center Circle */}
          <circle
            cx="600"
            cy="400"
            r="100"
            stroke="currentColor"
            strokeWidth="4"
          />
          {/* Center Spot */}
          <circle cx="600" cy="400" r="4" fill="currentColor" />

          {/* Left Penalty Area */}
          <rect
            x="100"
            y="250"
            width="200"
            height="300"
            stroke="currentColor"
            strokeWidth="4"
          />
          {/* Left Goal Area */}
          <rect
            x="100"
            y="325"
            width="60"
            height="150"
            stroke="currentColor"
            strokeWidth="4"
          />
          {/* Left Penalty Arc */}
          <path
            d="M300 325 A 100 100 0 0 1 300 475"
            stroke="currentColor"
            strokeWidth="4"
            fill="none"
          />
          {/* Left Penalty Spot */}
          <circle cx="220" cy="400" r="4" fill="currentColor" />

          {/* Right Penalty Area */}
          <rect
            x="900"
            y="250"
            width="200"
            height="300"
            stroke="currentColor"
            strokeWidth="4"
          />
          {/* Right Goal Area */}
          <rect
            x="1040"
            y="325"
            width="60"
            height="150"
            stroke="currentColor"
            strokeWidth="4"
          />
          {/* Right Penalty Arc */}
          <path
            d="M900 325 A 100 100 0 0 0 900 475"
            stroke="currentColor"
            strokeWidth="4"
            fill="none"
          />
          {/* Right Penalty Spot */}
          <circle cx="980" cy="400" r="4" fill="currentColor" />

          {/* Corner Arcs */}
          <path d="M130 100 A 30 30 0 0 0 100 130" stroke="currentColor" strokeWidth="4" fill="none" />
          <path d="M1070 100 A 30 30 0 0 1 1100 130" stroke="currentColor" strokeWidth="4" fill="none" />
          <path d="M100 670 A 30 30 0 0 0 130 700" stroke="currentColor" strokeWidth="4" fill="none" />
          <path d="M1100 670 A 30 30 0 0 1 1070 700" stroke="currentColor" strokeWidth="4" fill="none" />
        </svg>
      </div>

      {/* Radial Gradient overlay for premium feel */}
      <div className="absolute inset-0 z-0 bg-[radial-gradient(circle_at_center,transparent_20%,hsl(var(--background))_90%)]"></div>

      <div className="z-10 flex flex-col items-center justify-between w-full max-w-6xl px-8 py-12 h-screen">
        {/* Top Third: Logo */}
        <div className="flex-1 flex items-center justify-center w-full mt-12 z-10">
          <Logo size="lg" className="scale-125 md:scale-150" />
        </div>

        {/* Center: Main Content */}
        <div className="flex-[2] flex flex-col items-center justify-center w-full text-center space-y-8 z-10">
          <h1 className="text-5xl md:text-7xl lg:text-[5.5rem] font-black text-white uppercase tracking-tight leading-[1.1] drop-shadow-2xl max-w-5xl">
            Bringing the Football League System into Gaming
          </h1>
          <p className="text-2xl md:text-3xl lg:text-4xl font-bold tracking-[0.2em] uppercase text-gradient-primary">
            Play. Compete. Earn.
          </p>
        </div>

        {/* Bottom: Contact Info */}
        <div className="flex-1 w-full flex items-end justify-end pb-8 z-10">
          <a
            href="https://onevonestudios.com"
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm md:text-lg font-medium text-muted-foreground hover:text-white transition-colors tracking-wider"
          >
            onevonestudios.com
          </a>
        </div>
      </div>
    </section>
  );
}

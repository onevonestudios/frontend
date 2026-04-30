import { CoverSlide } from "@/components/pitch-deck/CoverSlide";
import { ProblemSlide } from "@/components/pitch-deck/ProblemSlide";
import { SolutionSlide } from "@/components/pitch-deck/SolutionSlide";
import { HowItWorksSlide } from "@/components/pitch-deck/HowItWorksSlide";
import { PyramidSlide } from "@/components/pitch-deck/PyramidSlide";
import { MarketSlide } from "@/components/pitch-deck/MarketSlide";
import { BusinessModelSlide } from "@/components/pitch-deck/BusinessModelSlide";
import { TractionSlide } from "@/components/pitch-deck/TractionSlide";
import { GoToMarketSlide } from "@/components/pitch-deck/GoToMarketSlide";
import { CompetitionSlide } from "@/components/pitch-deck/CompetitionSlide";
import { FinancialsSlide } from "@/components/pitch-deck/FinancialsSlide";
import { TheAskSlide } from "@/components/pitch-deck/TheAskSlide";
import { TeamSlide } from "@/components/pitch-deck/TeamSlide";
import { VisionSlide } from "@/components/pitch-deck/VisionSlide";
import { ClosingSlide } from "@/components/pitch-deck/ClosingSlide";
import { SlideWrapper } from "@/components/pitch-deck/SlideWrapper";

const SLIDES = [
  { name: "Cover", Component: CoverSlide },
  { name: "Problem", Component: ProblemSlide },
  { name: "Solution", Component: SolutionSlide },
  { name: "How It Works", Component: HowItWorksSlide },
  { name: "Pyramid", Component: PyramidSlide },
  { name: "Market", Component: MarketSlide },
  { name: "Business Model", Component: BusinessModelSlide },
  { name: "Traction", Component: TractionSlide },
  { name: "Go To Market", Component: GoToMarketSlide },
  { name: "Competition", Component: CompetitionSlide },
  { name: "Financials", Component: FinancialsSlide },
  { name: "The Ask", Component: TheAskSlide },
  { name: "Team", Component: TeamSlide },
  { name: "Vision", Component: VisionSlide },
  { name: "Closing", Component: ClosingSlide },
];

export default function PitchDeckPage() {
  return (
    <main className="h-screen w-full overflow-y-auto snap-y snap-mandatory scroll-smooth bg-background">
      {SLIDES.map(({ name, Component }, index) => (
        <SlideWrapper key={name} slideName={name} slideNumber={index + 1}>
          <Component />
        </SlideWrapper>
      ))}
    </main>
  );
}

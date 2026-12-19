import { PitchReader } from "@/components/pitch-deck/PitchReader";
import { FcMobileSlide } from "@/components/pitch-deck/FcMobileSlide";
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
import { ClosingSlide } from "@/components/pitch-deck/ClosingSlide";
import { SlideWrapper } from "@/components/pitch-deck/SlideWrapper";

const SLIDES = [
  { name: "Cover", Component: CoverSlide },
  { name: "Problem", Component: ProblemSlide },
  { name: "Solution", Component: SolutionSlide },
  { name: "How It Works", Component: HowItWorksSlide },
  { name: "FC Mobile", Component: FcMobileSlide },
  { name: "Pyramid", Component: PyramidSlide },
  { name: "Market", Component: MarketSlide },
  { name: "Business Model", Component: BusinessModelSlide },
  { name: "Traction", Component: TractionSlide },
  { name: "Go To Market", Component: GoToMarketSlide },
  { name: "Competition", Component: CompetitionSlide },
  { name: "Financials", Component: FinancialsSlide },
  { name: "The Ask", Component: TheAskSlide },
  { name: "Team", Component: TeamSlide },
  { name: "Closing", Component: ClosingSlide },
];

export default function PitchDeckPage() {
  return (
    <PitchReader names={SLIDES.map(slide => slide.name)}>
      {SLIDES.map(({ name, Component }, index) => (
        <SlideWrapper key={name} slideName={name} slideNumber={index + 1}>
          <Component />
        </SlideWrapper>
      ))}
    </PitchReader>
  );
}

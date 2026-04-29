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

export default function PitchDeckPage() {
  return (
    <main className="h-screen w-full overflow-y-auto snap-y snap-mandatory scroll-smooth bg-background">
      <CoverSlide />
      <ProblemSlide />
      <SolutionSlide />
      <HowItWorksSlide />
      <PyramidSlide />
      <MarketSlide />
      <BusinessModelSlide />
      <TractionSlide />
      <GoToMarketSlide />
      <CompetitionSlide />
      <FinancialsSlide />
      <TheAskSlide />
      <TeamSlide />
      <VisionSlide />
      <ClosingSlide />
    </main>
  );
}

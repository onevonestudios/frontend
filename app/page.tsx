import Navbar from "@/components/Navbar";
import HeroSection from "@/components/HeroSection";
import PartnersSection from "@/components/PartnersSection";
import PathToProSection from "@/components/PathToProSection";
import MonetizeSection from "@/components/MonetizeSection";
import TournamentsSection from "@/components/TournamentsSection";
import SecuritySection from "@/components/SecuritySection";
import LiveSection from "@/components/LiveSection";
import Footer from "@/components/Footer";
import FloatingButton from "@/components/FloatingButton";

export default function Home() {
  return (
    <div className="overflow-x-hidden selection:bg-primary selection:text-white">
      {/* Grid Pattern Background */}
      <div className="fixed inset-0 pointer-events-none z-0 grid-pattern opacity-100 "  />

      <Navbar />

      <main className="relative z-10">
        <HeroSection />
        <PartnersSection />
        <PathToProSection />
        <MonetizeSection />
        <TournamentsSection />
        <SecuritySection />
        <LiveSection />
      </main>

      <Footer />
      {/* <FloatingButton /> */}
    </div>
  );
}

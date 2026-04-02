import type { Metadata } from "next";
import Navbar from "@/components/Navbar";
import HeroSection from "@/components/HeroSection";
import PartnersSection from "@/components/PartnersSection";
import PathToProSection from "@/components/PathToProSection";
import MonetizeSection from "@/components/MonetizeSection";
import TournamentsSection from "@/components/TournamentsSection";
import SecuritySection from "@/components/SecuritySection";
import LiveSection from "@/components/LiveSection";
import Footer from "@/components/Footer";
import { createPageMetadata } from "@/lib/seo";

export const metadata: Metadata = createPageMetadata({
  title: "1v1 Football Esports Platform | Win Rewards, Compete in Leagues & Tournaments",
  description:
    "Join the next generation of EA Sports FC tournaments. Compete in skill-based 1v1 football leagues and tournaments, earn promotion to higher leagues, avoid relegation to lower leagues, win rewards, and stream live gameplay on Twitch and YouTube for extra revenue on oneVone Studios.",
  path: "/",
  keywords: [
    "1v1 football esports",
    "EA Sports FC tournaments",
    "EA Sports FC rewards",
    "EA Sports FC skill-based gaming",
    "EA Sports FC earn rewards",
    "EA Sports FC online gaming",
    "EA Sports FC football gaming",
    "EA Sports FC football tournaments",
    "win money football gaming",
    "online football tournaments rewards",
    "competitive FC gaming",
    "1v1 soccer leagues",
    "esports football competitions",
    "play football online 1v1",
    "football leaderboard rankings",
    "skill-based football gaming",
    "earn rewards gaming platform",
    "oneVone Studios",
  ],
});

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

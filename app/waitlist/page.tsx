import LandingNav from "@/components/landing/LandingNav";
import { EarlyAccess } from "@/components/landing/EarlyAccess";
import Footer from "@/components/Footer";
import { WaitlistForm } from "./WaitlistForm";

export default function WaitlistPage() {
  return (
    <div id="top" className="min-h-screen bg-white font-display text-[#101d30] selection:bg-primary/20">
      <LandingNav />
      <main className="mx-auto w-[90%] max-w-7xl pb-16">
        <EarlyAccess><WaitlistForm /></EarlyAccess>
      </main>
      <Footer />
    </div>
  );
}

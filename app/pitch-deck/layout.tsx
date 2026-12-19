import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "oneVoneStudios Pitch Deck",
  description: "Bringing the Football League System into Gaming",
};

export default function PitchDeckLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-white text-[#101d30] selection:bg-teal-100">
      {children}
    </div>
  );
}
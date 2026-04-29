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
    <div className="dark min-h-screen bg-background text-foreground selection:bg-primary selection:text-white">
      {children}
    </div>
  );
}
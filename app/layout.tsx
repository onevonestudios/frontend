import type { Metadata } from "next";
import "./globals.css";
import { Providers } from "@/components/Providers";
import StoreProvider from "@/lib/redux/StoreProvider";
import { Toaster } from "@/components/ui/sonner";
import { AuthSessionHandler } from "@/components/auth/AuthSessionHandler";
import { AchievementToastListener } from "@/components/achievements/AchievementToastListener";
import { DeferredSupportChatWidget } from "@/components/layout/DeferredRootWidgets";

export const metadata: Metadata = {
  title: "oneVoneStudios",
  description: "The ultimate 1v1 football eSports platform",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <StoreProvider>
          <AuthSessionHandler />
          <AchievementToastListener />
          <Providers>{children}</Providers>
          <Toaster />
          <DeferredSupportChatWidget />
        </StoreProvider>
      </body>
    </html>
  );
}

import type { Metadata, Viewport } from "next";
import "./globals.css";
import { Providers } from "@/components/Providers";
import StoreProvider from "@/lib/redux/StoreProvider";
import { Toaster } from "@/components/ui/sonner";
import { AuthSessionProvider } from "@/lib/auth/AuthReadyContext";
import { AuthSessionHandler } from "@/components/auth/AuthSessionHandler";
import { AchievementToastListener } from "@/components/achievements/AchievementToastListener";
import { DeferredSupportChatWidget } from "@/components/layout/DeferredRootWidgets";
import { ROOT_METADATA, buildOrganizationSchema, buildWebSiteSchema } from "@/lib/seo";
import { JsonLd } from "@/components/JsonLd";
import { AnalyticsProvider } from "@/components/analytics/AnalyticsProvider";

export const metadata: Metadata = ROOT_METADATA;

export const viewport: Viewport = {
  themeColor: "#050b17",
  colorScheme: "dark light",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <JsonLd data={[buildOrganizationSchema(), buildWebSiteSchema()]} />
        <StoreProvider>
          <AnalyticsProvider>
            <AuthSessionProvider>
              <AuthSessionHandler />
            <AchievementToastListener />
            <Providers>{children}</Providers>
            <Toaster />
            <DeferredSupportChatWidget />
            </AuthSessionProvider>
          </AnalyticsProvider>
        </StoreProvider>
      </body>
    </html>
  );
}

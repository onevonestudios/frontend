import type { Metadata } from "next";
import "./globals.css";
import { Providers } from "@/components/Providers";
import StoreProvider from "@/lib/redux/StoreProvider";
import { Toaster } from "@/components/ui/sonner";
import { AuthSessionHandler } from "@/components/auth/AuthSessionHandler";
import { SupportChatWidgetWrapper } from "@/components/support/SupportChatWidgetWrapper";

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
          <Providers>{children}</Providers>
          <Toaster />
          <SupportChatWidgetWrapper />
        </StoreProvider>
      </body>
    </html>
  );
}

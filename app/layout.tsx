import type { Metadata } from "next";
import "./globals.css";
import { Providers } from "@/components/Providers";
import StoreProvider from "@/lib/redux/StoreProvider";
import { Toaster } from "@/components/ui/sonner";
import { AuthSessionHandler } from "@/components/auth/AuthSessionHandler";

export const metadata: Metadata = {
  title: "oneVone Play",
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
        </StoreProvider>
      </body>
    </html>
  );
}

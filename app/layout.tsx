import type { Metadata } from "next";
import "./globals.css";
import { Providers } from "@/components/Providers";
import StoreProvider from "@/lib/redux/StoreProvider";

export const metadata: Metadata = {
  title: "oneVone eSports",
  description: "The ultimate eSports platform",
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
          <Providers>{children}</Providers>
        </StoreProvider>
      </body>
    </html>
  );
}

import type { Metadata } from "next";
import { LogoGallery } from "./LogoGallery";

export const metadata: Metadata = {
  title: "Logo concepts · oneVone Studios",
  robots: { index: false, follow: false },
};

export default function LogosPage() {
  return <LogoGallery />;
}

import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

interface MarketingLayoutProps {
    children: React.ReactNode;
}

/**
 * Layout for marketing/public pages with Navbar and Footer
 * Used for: home, how-it-works, terms, privacy, rules, etc.
 */
export function MarketingLayout({ children }: MarketingLayoutProps) {
    return (
        <div className="min-h-screen flex flex-col">
            <Navbar />
            <main className="flex-1">{children}</main>
            <Footer />
        </div>
    );
}

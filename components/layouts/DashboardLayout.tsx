"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
    LayoutDashboard,
    Trophy,
    Calendar,
    Settings,
    BarChart3,
    ShoppingBag,
    Bell,
    Search,
    Wallet,
} from "lucide-react";
import { Logo } from "@/components/brand";
import { cn } from "@/lib/utils";

const sidebarNavItems = [
    { icon: LayoutDashboard, label: "Dashboard", href: "/dashboard", active: true },
    { icon: Trophy, label: "My Leagues", href: "/leagues" },
    { icon: Calendar, label: "Matches", href: "/match-lobby" },
    { icon: Settings, label: "Settings", href: "/profile" },
    { icon: BarChart3, label: "Leaderboards", href: "/champions-league/bracket" },
    { icon: ShoppingBag, label: "Store", href: "/store" },
];

interface DashboardLayoutProps {
    children: React.ReactNode;
}

/**
 * Layout for authenticated dashboard pages with sidebar navigation
 * Used for: dashboard, profile, leagues management, etc.
 */
export function DashboardLayout({ children }: DashboardLayoutProps) {
    const pathname = usePathname();

    return (
        <div className="min-h-screen bg-background flex">
            {/* Sidebar */}
            <aside className="hidden lg:flex w-64 flex-col border-r border-border bg-card">
                {/* Logo */}
                <div className="p-6 border-b border-border">
                    <Link href="/">
                        <Logo size="sm" />
                    </Link>
                </div>

                {/* Navigation */}
                <nav className="flex-1 p-4 space-y-1">
                    {sidebarNavItems.map((item) => {
                        const isActive = pathname === item.href;
                        return (
                            <Link
                                key={item.href}
                                href={item.href}
                                className={cn(
                                    "flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors",
                                    isActive
                                        ? "bg-primary/10 text-primary"
                                        : "text-muted-foreground hover:bg-muted hover:text-foreground"
                                )}
                            >
                                <item.icon className="size-5" />
                                {item.label}
                            </Link>
                        );
                    })}
                </nav>

                {/* Wallet Section */}
                <div className="p-4 border-t border-border">
                    <div className="bg-muted rounded-lg p-4">
                        <div className="flex items-center gap-2 text-sm text-muted-foreground mb-1">
                            <Wallet className="size-4" />
                            Wallet Balance
                        </div>
                        <div className="text-2xl font-bold">$0.00</div>
                    </div>
                </div>
            </aside>

            {/* Main Content */}
            <div className="flex-1 flex flex-col">
                {/* Top Header */}
                <header className="h-16 border-b border-border bg-card flex items-center justify-between px-6">
                    {/* Mobile Logo */}
                    <div className="lg:hidden">
                        <Link href="/">
                            <Logo size="sm" />
                        </Link>
                    </div>

                    {/* Search */}
                    <div className="hidden md:flex items-center gap-2 bg-muted rounded-lg px-4 py-2 flex-1 max-w-md">
                        <Search className="size-4 text-muted-foreground" />
                        <input
                            type="text"
                            placeholder="Search leagues, players..."
                            className="bg-transparent border-none outline-none text-sm flex-1"
                        />
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-4">
                        <button className="relative p-2 rounded-lg hover:bg-muted transition-colors">
                            <Bell className="size-5 text-muted-foreground" />
                            <span className="absolute top-1 right-1 size-2 bg-primary rounded-full" />
                        </button>
                        <div className="size-10 rounded-full bg-muted" />
                    </div>
                </header>

                {/* Page Content */}
                <main className="flex-1 overflow-auto">{children}</main>
            </div>
        </div>
    );
}

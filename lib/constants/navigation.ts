import { Activity, Home, Trophy, Star, Info, CircleHelp } from "lucide-react";
import type { LucideIcon } from "lucide-react";

export interface NavLink {
    href: string;
    label: string;
    icon: LucideIcon;
}

/**
 * Main navigation links used in Navbar and mobile bottom nav
 */
export const NAV_LINKS: NavLink[] = [
    { href: "/leagues", label: "Leagues", icon: Trophy },
    { href: "/scores", label: "Scores", icon: Activity },
    { href: "/trivia", label: "Trivia", icon: CircleHelp },
    { href: "/champions-league", label: "Champions League", icon: Star },
    { href: "/how-it-works", label: "How It Works", icon: Info },
];

/**
 * Dashboard sidebar navigation
 */
export const DASHBOARD_NAV_LINKS: NavLink[] = [
    { href: "/dashboard", label: "Dashboard", icon: Home },
    { href: "/leagues", label: "My Leagues", icon: Trophy },
    { href: "/profile", label: "Profile", icon: Info },
];

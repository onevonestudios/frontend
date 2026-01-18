"use client";

import { Gamepad2, Menu, X, Home, Trophy, Star, LayoutDashboard, Info } from "lucide-react";
import Link from "next/link";
import { useState, useEffect } from "react";
import { usePathname } from "next/navigation";

const Logo = () => (
  <svg className="size-6 text-white" fill="none" viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg">
    <path d="M24 4L4 14V34L24 44L44 34V14L24 4ZM24 10.5L38 17.5V30.5L24 37.5L10 30.5V17.5L24 10.5Z" fill="currentColor" />
  </svg>
);

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const pathname = usePathname();

  const toggleMenu = () => setIsOpen(!isOpen);

  // Close menu when pathname changes
  useEffect(() => {
    setIsOpen(false);
  }, [pathname]);

  const navLinks = [
    { href: "/leagues", label: "Leagues", icon: Trophy },
    { href: "/champions-league", label: "Champions League", icon: Star },
    { href: "/how-it-works", label: "How It Works", icon: Info },
    // { href: "/live", label: "Live", icon: Gamepad2 },
  ];

  return (
    <>
      <nav className={`sticky top-0 z-50 transition-all duration-300 ${isOpen ? "bg-white" : "bg-white/95 lg:glass-nav"}`}>
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3 z-50 relative">
            <div className="bg-primary p-2 rounded shadow-sm">
              <Logo />
            </div>
            <h2 className="text-lg md:text-3xl font-bold tracking-tight mt-1 font-heading">
              <span className="text-primary">one</span>V<span className="text-primary">one</span> Play
            </h2>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden lg:flex items-center gap-8">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`text-sm font-bold transition-colors tracking-widest font-heading ${pathname === link.href ? "text-primary" : "text-muted-foreground hover:text-primary"
                  }`}
              >
                {link.label}
              </Link>
            ))}
          </div>

          {/* Auth Buttons */}
          <div className="flex items-center gap-4">
            {/* Desktop Auth */}
            <div className="hidden lg:flex items-center gap-4">
              <Link
                href="/signin"
                className="text-sm font-bold px-6 py-2 rounded-lg border border-slate-200 hover:bg-slate-50 transition-all font-display uppercase tracking-wider"
              >
                Log In
              </Link>
              <Link href="/signup" className="btn-primary px-6 py-2 rounded-lg text-sm">
                Play Now
              </Link>
            </div>

            {/* Mobile Play Now (Visible on mobile header) */}
            <Link href="/signup" className="lg:hidden btn-primary px-4 py-2 rounded-lg text-xs">
              Play Now
            </Link>
          </div>

          {/* Mobile Navigation Overlay */}
          <div
            className={`fixed inset-0 bg-white dark:bg-slate-950 z-40 lg:hidden transition-all duration-300 ease-in-out flex flex-col pt-24 px-8 ${isOpen ? "opacity-100 visible translate-x-0" : "opacity-0 invisible translate-x-full"
              }`}
          >
            <div className="flex flex-col gap-6">
              <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest mb-2">Navigation</p>
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`text-3xl font-bold tracking-tighter font-heading flex items-center gap-4 ${pathname === link.href ? "text-primary" : "text-foreground"
                    }`}
                >
                  <link.icon className={`size-6 ${pathname === link.href ? "text-primary" : "text-muted-foreground"}`} />
                  {link.label}
                </Link>
              ))}
            </div>

            <div className="mt-auto mb-12 flex flex-col gap-4">
              <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest mb-2">Account</p>
              <Link
                href="/signin"
                className="w-full text-center text-lg font-bold px-6 py-4 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-900 transition-all font-display uppercase tracking-wider"
              >
                Log In
              </Link>
              <Link
                href="/signup"
                className="w-full btn-primary px-6 py-4 rounded-xl text-lg text-center"
              >
                Create Account
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Support Bottom Navbar (Mobile Only) */}
      <div className="lg:hidden fixed bottom-6 left-1/2 -translate-x-1/2 z-50 w-[90%] max-w-md">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl flex items-center justify-around p-2 px-4 h-16">
          <Link
            href="/"
            className={`flex flex-col items-center gap-1 p-2 rounded-xl transition-all ${pathname === "/" ? "text-primary bg-primary/10" : "text-muted-foreground"
              }`}
          >
            <Home className="size-5" />
            <span className="text-[9px] font-bold uppercase tracking-tighter whitespace-nowrap">Home</span>
          </Link>
          {navLinks.slice(0, 3).map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`flex flex-col items-center gap-1 p-2 rounded-xl transition-all ${pathname === link.href ? "text-primary bg-primary/10" : "text-muted-foreground"
                }`}
            >
              <link.icon className="size-5" />
              <span className="text-[9px] font-bold uppercase tracking-tighter whitespace-nowrap">
                {link.label === "Champions League" ? "Champions" : link.label === "Pro Leagues" ? "Leagues" : link.label}
              </span>
            </Link>
          ))}
          <button
            onClick={toggleMenu}
            className={`flex flex-col items-center gap-1 p-2 rounded-xl transition-all ${isOpen ? "text-primary bg-primary/10" : "text-muted-foreground"
              }`}
          >
            {isOpen ? <X className="size-5" /> : <Menu className="size-5" />}
            <span className="text-[9px] font-bold uppercase tracking-tighter whitespace-nowrap">More</span>
          </button>
        </div>
      </div>
    </>
  );
};

export default Navbar;

"use client";

import React from 'react';
import Link from "next/link";
import { Shield, Gavel, Scale, UserCheck, Wallet, AlertCircle, ChevronRight, Gamepad2, Search, Info } from "lucide-react";
import Navbar from "@/components/Navbar";

const TermsPage = () => {
    const sections = [
        {
            id: "acceptance",
            icon: Shield,
            title: "1. Acceptance of Terms",
            content: "By accessing or using the oneVoneStudios platform, you agree to be bound by these Terms of Service and all applicable laws and regulations. oneVoneStudios provides a professional, skill-based competitive infrastructure for 1v1 football gaming. If you do not agree with any of these terms, you are prohibited from using or accessing this site."
        },
        {
            id: "eligibility",
            icon: UserCheck,
            title: "2. Eligibility & Registration",
            content: "You must be at least 18 years of age to participate in paid entry tournaments or to withdraw winnings. Users in certain jurisdictions where skill-based gaming for prizes is restricted are prohibited from participating in cash-prize events. You agree to provide accurate, current, and complete information during the registration process and to update such information to keep it accurate."
        },
        {
            id: "skill-gaming",
            icon: Scale,
            title: "3. Skill-Based Gaming",
            content: "oneVoneStudios is a platform for games of skill. Outcomes are determined by the physical and mental ability of the participants. oneVoneStudios does not offer games of chance, gambling, or sports betting. We strictly adhere to all local and international regulations regarding skill-based competition."
        },
        {
            id: "fair-play",
            icon: Gavel,
            title: "4. Fair Play & Anti-Cheat",
            content: "Integrity is our core value. Any form of cheating, including but not limited to: using third-party software, match-fixing, smurfing (using multiple accounts), or exploiting game bugs, will result in immediate disqualification and a permanent ban. oneVoneStudios reserves the right to review match VODs and controller overlays to ensure compliance."
        },
        {
            id: "financials",
            icon: Wallet,
            title: "5. Payments, Winnings & KYC",
            content: "Winnings are credited to your oneVoneStudios virtual wallet. Before your first withdrawal, you must complete our Know Your Customer (KYC) verification process to comply with anti-money laundering regulations. You are responsible for any taxes applicable to your winnings in your local jurisdiction."
        },
        {
            id: "conduct",
            icon: AlertCircle,
            title: "6. User Conduct",
            content: "oneVoneStudios maintains a professional environment. Harassment, hate speech, or abusive behavior toward other players or staff will not be tolerated. Users must respect the tournament organizers' decisions, which are final and binding in all matters related to the competition."
        },
        {
            id: "liability",
            icon: Info,
            title: "7. Limitation of Liability",
            content: "oneVoneStudios is provided on an 'as is' and 'as available' basis. We do not guarantee that the service will be uninterrupted or error-free. oneVoneStudios is not liable for any loss of winnings or data resulting from technical failures, server downtime, or internet connectivity issues on the user's end."
        }
    ];

    return (
        <div className="min-h-screen bg-[#f8fafb] text-slate-900 font-sans selection:bg-primary selection:text-white">
            <Navbar />

            <main className="max-w-7xl mx-auto px-6 py-12 lg:py-20">
                {/* Header Section */}
                <div className="flex flex-col items-center text-center mb-20">
                    <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 text-primary text-[10px] font-black uppercase tracking-widest border border-primary/20 mb-6 font-heading">
                        Legal Infrastructure
                    </div>
                    <h1 className="text-6xl lg:text-8xl font-bold tracking-tighter text-slate-900 font-heading uppercase leading-[0.9] mb-6">
                        Terms of <span className="text-primary italic">Service</span>
                    </h1>
                    <p className="text-xl text-slate-500 font-bold max-w-2xl leading-relaxed font-display">
                        The legal framework governing elite competitive play on the oneVoneStudios platform.
                        Designed to ensure fairness, security, and professional integrity.
                    </p>
                    <div className="mt-8 flex items-center gap-4 text-sm font-black text-slate-400 uppercase tracking-widest font-heading">
                        <span>Last Updated: January 18, 2024</span>
                        <span className="size-1 bg-slate-300 rounded-full"></span>
                        <span>Version 2.4.0</span>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-16">
                    {/* Sidebar Navigation */}
                    <div className="lg:col-span-4">
                        <div className="sticky top-32 space-y-2">
                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-6 ml-4">Table of Contents</p>
                            {sections.map((section) => (
                                <a
                                    key={section.id}
                                    href={`#${section.id}`}
                                    className="flex items-center justify-between p-4 rounded-2xl hover:bg-white hover:shadow-sm transition-all group border border-transparent hover:border-slate-100"
                                >
                                    <span className="font-bold text-slate-600 group-hover:text-primary transition-colors font-display">{section.title}</span>
                                    <ChevronRight className="size-4 text-slate-300 group-hover:text-primary group-hover:translate-x-1 transition-all" />
                                </a>
                            ))}

                            <div className="mt-12 p-8 rounded-2xl bg-slate-900 text-white relative overflow-hidden group">
                                <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:scale-110 transition-transform">
                                    <Shield className="size-24" />
                                </div>
                                <h3 className="text-2xl font-bold font-heading uppercase mb-4 relative z-10">Need Help?</h3>
                                <p className="text-slate-400 text-sm font-bold mb-6 relative z-10 font-display">
                                    Our legal and support teams are available 24/7 to clarify any terms or assist with disputes.
                                </p>
                                <Link href="/support" className="w-full py-4 bg-primary text-white rounded-2xl font-black text-sm shadow-xl shadow-primary/20 hover:opacity-90 transition-all active:scale-95 relative z-10 font-heading uppercase tracking-widest flex items-center justify-center">
                                    Contact Support
                                </Link>
                            </div>
                        </div>
                    </div>

                    {/* Main Content */}
                    <div className="lg:col-span-8">
                        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-8 md:p-16 space-y-20">
                            <p className="text-lg text-slate-600 mb-12 leading-relaxed font-display font-medium">
                                Welcome to oneVoneStudios. These terms govern your use of our platform and services.
                                Please read them carefully as they contain important information regarding your
                                legal rights and obligations.
                            </p>
                            {sections.map((section) => (
                                <section key={section.id} id={section.id} className="scroll-mt-32">
                                    <div className="flex items-center gap-4 mb-6">
                                        <div className="size-12 rounded-2xl bg-primary/10 flex items-center justify-center text-primary">
                                            <section.icon className="size-6" />
                                        </div>
                                        <h2 className="text-3xl font-bold font-heading uppercase tracking-tight text-slate-900">
                                            {section.title}
                                        </h2>
                                    </div>
                                    <div className="pl-16">
                                        <p className="text-lg text-slate-600 leading-relaxed font-display font-medium">
                                            {section.content}
                                        </p>
                                    </div>
                                </section>
                            ))}

                            <div className="pt-12 border-t border-slate-50">
                                <p className="text-slate-400 text-sm font-bold italic font-display">
                                    By clicking "Sign Up" or "Join Tournament", you acknowledge that you have read,
                                    understood, and agreed to be bound by these Terms of Service in their entirety.
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </main>

            <footer className="mt-20 py-12 border-t border-slate-100 text-center">
                <p className="text-[11px] font-black text-slate-400 uppercase tracking-[0.3em] font-heading">
                    © 2026 oneVoneStudios. All rights reserved. Professional Esports Infrastructure.
                </p>
            </footer>
        </div>
    );
};

export default TermsPage;

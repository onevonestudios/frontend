"use client";

import React from 'react';
import Link from "next/link";
import {
    Shield,
    Database,
    ClipboardList,
    Share2,
    Globe,
    Clock,
    Lock,
    Cookie,
    Baby,
    Mail,
    ChevronRight,
    Search,
    Info
} from "lucide-react";
import Navbar from "@/components/Navbar";

const PrivacyPage = () => {
    const sections = [
        {
            id: "general",
            icon: Shield,
            title: "1. General Information",
            content: "oneVoneStudios (operated by oneVone Studios) is dedicated to protecting your privacy. This Privacy Policy explains how we collect, use, and protect your personal information when you use our platform for professional 1v1 gaming competitions. We act as the data controller for the processing of your personal data."
        },
        {
            id: "collection",
            icon: Database,
            title: "2. Data We Collect",
            content: "We collect information necessary to provide our services, including: identity data (name, birthdate, country), contact data (email), financial data (payment details for tournament entries and winnings), and technical data (IP address, device type). We also link your game-specific identities (e.g., EA ID, Riot ID) to track match results and fair play."
        },
        {
            id: "usage",
            icon: ClipboardList,
            title: "3. How We Use Your Data",
            content: "Your data is used to: administrate your account, verify your identity for prize eligibility, manage tournament brackets, prevent fraud/cheating, and provide customer support. We process this data based on contractual necessity, legal obligations, and our legitimate interest in maintaining a secure and fair competitive environment."
        },
        {
            id: "sharing",
            icon: Share2,
            title: "4. Disclosure of Data",
            content: "We may share your information with trusted third parties, including: tournament organizers and sponsors, payment processors (to facilitate withdrawals), and service providers who assist with our operations. We never sell your personal data to third parties for marketing purposes."
        },
        {
            id: "international",
            icon: Globe,
            title: "5. International Transfers",
            content: "oneVoneStudios operates globally. Your data may be transferred to and processed in countries outside of your home jurisdiction. For users in the EU or UK, we ensure such transfers are protected by Standard Contractual Clauses or other approved legal mechanisms."
        },
        {
            id: "retention",
            icon: Clock,
            title: "6. Data Retention",
            content: "We retain your personal data for as long as your account is active or as needed to provide our services. We may keep certain information for longer periods if required by law (e.g., tax records) or to resolve disputes. Inactive accounts may be scheduled for deletion after 24 months of total inactivity."
        },
        {
            id: "rights",
            icon: Lock,
            title: "7. Your Legal Rights",
            content: "You have the right to: access the personal data we hold about you, request corrections to inaccurate data, request the erasure of your data, object to specific processing activities, and request the transfer of your data to another service. You can exercise these rights through your account settings or by contacting our legal team."
        },
        {
            id: "cookies",
            icon: Cookie,
            title: "8. Cookies & Tracking",
            content: "We use cookies and similar technologies to enhance your experience, remember your preferences, and analyze platform traffic. You can manage your cookie preferences through your browser settings, though some platform features may be limited if cookies are disabled."
        },
        {
            id: "children",
            icon: Baby,
            title: "9. Children's Privacy",
            content: "oneVoneStudios is not intended for children under the age of 13 (or 16 in certain jurisdictions). We do not knowingly collect data from children. If we become aware that a child has provided us with personal information, we will take immediate steps to delete such data and close the associated account."
        },
        {
            id: "contact",
            icon: Mail,
            title: "10. Contact Us",
            content: "If you have questions about this Privacy Policy or our data practices, please contact us at legal@onevonestudios.com. You also have the right to lodge a complaint with your local data protection authority if you have concerns about how we process your personal data."
        }
    ];

    return (
        <div className="min-h-screen bg-[#f8fafb] text-slate-900 font-sans selection:bg-primary selection:text-white">
            <Navbar />

            <main className="max-w-7xl mx-auto px-6 py-12 lg:py-20">
                {/* Header Section */}
                <div className="flex flex-col items-center text-center mb-20">
                    <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 text-primary text-[10px] font-black uppercase tracking-widest border border-primary/20 mb-6 font-heading">
                        Data Protection
                    </div>
                    <h1 className="text-6xl lg:text-8xl font-bold tracking-tighter text-slate-900 font-heading uppercase leading-[0.9] mb-6">
                        Privacy <span className="text-primary italic">Policy</span>
                    </h1>
                    <p className="text-xl text-slate-500 font-bold max-w-2xl leading-relaxed font-display">
                        Transparency and data security at the core of your gaming experience.
                        Your privacy is our priority.
                    </p>
                    <div className="mt-8 flex items-center gap-4 text-sm font-black text-slate-400 uppercase tracking-widest font-heading">
                        <span>Last Updated: January 19, 2026</span>
                        <span className="size-1 bg-slate-300 rounded-full"></span>
                        <span>Version 1.1.0</span>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-16">
                    {/* Sidebar Navigation */}
                    <div className="lg:col-span-4">
                        <div className="sticky top-32 space-y-2">
                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-6 ml-4">Policy Contents</p>
                            {sections.map((section) => (
                                <a
                                    key={section.id}
                                    href={`#${section.id}`}
                                    className="flex items-center justify-between p-4 rounded-2xl hover:bg-white hover:shadow-sm transition-all group border border-transparent hover:border-slate-100"
                                >
                                    <span className="font-bold text-slate-600 group-hover:text-primary transition-colors font-display text-sm">{section.title}</span>
                                    <ChevronRight className="size-4 text-slate-300 group-hover:text-primary group-hover:translate-x-1 transition-all" />
                                </a>
                            ))}

                            <div className="mt-12 p-8 rounded-2xl bg-slate-900 text-white relative overflow-hidden group">
                                <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:scale-110 transition-transform">
                                    <Shield className="size-24" />
                                </div>
                                <h3 className="text-2xl font-bold font-heading uppercase mb-4 relative z-10">Data Safety</h3>
                                <p className="text-slate-400 text-sm font-bold mb-6 relative z-10 font-display">
                                    We use industry-standard encryption and security protocols to keep your information safe and sound.
                                </p>
                                <button className="w-full py-4 bg-primary text-white rounded-2xl font-black text-sm shadow-xl shadow-primary/20 hover:opacity-90 transition-all active:scale-95 relative z-10 font-heading uppercase tracking-widest">
                                    Privacy Settings
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* Main Content */}
                    <div className="lg:col-span-8">
                        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-8 md:p-16 space-y-20">
                            <p className="text-lg text-slate-600 mb-12 leading-relaxed font-display font-medium">
                                At oneVoneStudios, we understand that your data is personal and important. This policy
                                outlines our commitment to transparency and explains how we handle your information
                                when you compete on our platform.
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
                                    This Privacy Policy may be updated from time to time. Significant changes will be
                                    notified to users via email or through a prominent notice on our platform.
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </main>

            <footer className="mt-20 py-12 border-t border-slate-100 text-center">
                <p className="text-[11px] font-black text-slate-400 uppercase tracking-[0.3em] font-heading">
                    © 2026 oneVoneStudios. All rights reserved. Your trust is our foundation.
                </p>
            </footer>
        </div>
    );
};

export default PrivacyPage;

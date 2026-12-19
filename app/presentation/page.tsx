"use client";

import styles from "@/components/pitch-deck/deck.module.css";

import React from "react";
import { DeckControls, useDeck } from "@/components/pitch-deck/DeckControls";
import {
    ChevronRight,
    Maximize,
    Zap,
    Users,
    LayoutDashboard,
    Mail,
    FileText,
    ShieldCheck,
    Truck,
    ShoppingCart,
    UserCheck,
    Rocket,
    BarChart3,
    Store,
    Database,
    CreditCard,
    Bell,
    Settings,
    FileSearch,
    Package
} from "lucide-react";

// --- Components ---

const Slide = ({ children, isActive, direction }: { children: React.ReactNode, isActive: boolean, direction: number }) => {
    if (!isActive) return null;

    return (
        <div className={`absolute inset-0 w-full h-full overflow-auto px-5 md:px-16 py-28 transition-all duration-700 ease-out ${direction > 0 ? 'animate-in fade-in slide-in-from-right-20' : 'animate-in fade-in slide-in-from-left-20'
            }`}>
            <div className="min-h-full flex flex-col items-center justify-center">{children}</div>
        </div>
    );
};

const StatusBadge = ({ status }: { status: string }) => {
    const isLaunched = status === "Launched" || status === "Done";
    const isInProgress = status === "In Progress";
    return (
        <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${isLaunched ? 'bg-primary/20 text-teal-800 border border-primary/20' :
            isInProgress ? 'bg-violet-100 text-violet-800 border border-violet-200' :
                'bg-slate-100 text-slate-600 border border-slate-200'
            }`}>
            {status}
        </span>
    );
};

const SectionSlide = ({ title, subtitle, isActive, direction }: { title: string, subtitle: string, isActive: boolean, direction: number }) => (
    <Slide isActive={isActive} direction={direction}>
        <div className="text-center space-y-6">
            <span className="text-teal-800 font-black uppercase tracking-[0.4em] text-xs">Section Phase</span>
            <h2 className="text-[11vw] md:text-8xl font-black tracking-tighter leading-tight">{title}<span className="text-primary">.</span></h2>
            <p className="text-xl md:text-2xl text-slate-600 font-medium max-w-2xl mx-auto">{subtitle}</p>
        </div>
    </Slide>
);

const RoadmapPresentation = () => {
    const slides = [
        // Slide 0: Title
        { type: 'title' },
        // Slide 1: Remote Portal Section
        { type: 'section', title: 'Remote Portal', subtitle: 'Device-procument infrastructure and management tools.' },
        // Slide 2: December Recap (Remote)
        {
            type: 'roadmap', month: 'December', title: 'Foundation', status: 'Launched', portal: 'Remote', items: [
                { icon: LayoutDashboard, title: "Dashboard Optimization", desc: "Core dashboard infrastructure fixes." },
                { icon: Mail, title: "Notification Logic", desc: "Additional email recipients for seamless order confirmation flows." },
                { icon: FileText, title: "Import Templates", desc: "Professional, standardized templates for rapid catalog ingestion." },
                { icon: Zap, title: "Catalog Automation", desc: "Auto-approval toggles and level-based user access controls." },
                { icon: Truck, title: "Public Tracking", desc: "No-login required tracking pages with dedicated status links." }
            ]
        },
        // Slide 3: January (Remote)
        {
            type: 'roadmap', month: 'January', title: 'Security', status: 'In Progress', portal: 'Remote', items: [
                { icon: ShieldCheck, title: "Signature Requirement", desc: "Signature-required protocols for optimized delivery." },
                { icon: FileSearch, title: "Cancellation Requests", desc: "Admin related workflow to request order cancellation." },
                { icon: BarChart3, title: "Budget Catalogs", desc: "Department and country-level budget controls per catalog." },
                { icon: Users, title: "HRIS & User Journey Tracking", desc: "PostHog/Customer.io integration and HRIS visibility improvement." }
            ]
        },
        // Slide 4: February (Remote)
        {
            type: 'roadmap', month: 'February', title: 'Experience', status: 'Planned', portal: 'Remote', items: [
                { icon: ShoppingCart, title: "Marketplace Overhaul", desc: "Global device view, Advanced search and filtering, holidays/situations support, Device in transit overview" },
                { icon: UserCheck, title: "Self-Verification", desc: "Employee verification of personal details before delivery, dual email setup general email and employee email to edit information" },
                { icon: Rocket, title: "Outcome-Focused Dashboard Redesign:", desc: "Redesigned dashboard focusing on quick actions and transit overview." }
            ]
        },
        // Slide 5: March (Remote)
        {
            type: 'roadmap', month: 'March', title: 'Velocity', status: 'Planned', portal: 'Remote', items: [
                { icon: Rocket, title: "Shortcut Flows", desc: "4-step onboarding/offboarding vs previous 6. User-first actions." },
                { icon: Maximize, title: "Custom Requests", desc: "Direct-action button on marketplace without search friction." }
            ]
        },
        // Slide 6: Vendor Portal Section
        { type: 'section', title: 'Vendor Portal', subtitle: 'Scaling the partner ecosystem and supply chain.' },
        // Slide 7: December (Vendor)
        {
            type: 'roadmap', month: 'December', title: 'Onboarding', status: 'In Progress', portal: 'Vendor', items: [
                { icon: UserCheck, title: "Registration & Verify", desc: "Account creation, business verification, and document upload." },
                { icon: Settings, title: "Roles & Coverage", desc: "User role assignments and geographic coverage configuration." },
                { icon: Database, title: "Service Setup", desc: "Service logic (onboarding, repairs, storage) and initial inventory setup." }
            ]
        },
        // Slide 8: January (Vendor)
        {
            type: 'roadmap', month: 'January', title: 'Catalog', status: 'Not Started', portal: 'Vendor', items: [
                { icon: Store, title: "Device Availability", desc: "Live pricing updates and regional availability settings." },
                { icon: Package, title: "Catalog Sync", desc: "Seamless device additions and real-time Rayda marketplace sync." }
            ]
        },
        // Slide 9: February (Vendor)
        {
            type: 'roadmap', month: 'February', title: 'Workflows', status: 'Not Started', portal: 'Vendor', items: [
                { icon: LayoutDashboard, title: "Vendor Dashboard", desc: "Order summaries, RFQ requests, and performance metrics." },
                { icon: Zap, title: "Order Processing", desc: "Service workflows: Acceptance, rfqs, notes, and bulk processing." },
                { icon: Truck, title: "Asset Cycles", desc: "Managing collection scheduling, repairs, and delivery transfers." }
            ]
        },
        // Slide 10: March (Vendor)
        {
            type: 'roadmap', month: 'March', title: 'Updates', status: 'Not Started', portal: 'Vendor', items: [
                { icon: CreditCard, title: "Payment Info", desc: "Integrated banking and automated payment detail setup." },
                { icon: Bell, title: "Notifications+", desc: "Order alerts, status update notifications, and escalation workflows." }
            ]
        },
        // Slide 11: Closing
        { type: 'closing' }
    ];

    const totalSlides = slides.length;

    const { currentSlide, direction, nextSlide, prevSlide, restart } = useDeck(totalSlides);

    return (
        <div className={`${styles.deck} fixed inset-0 overflow-hidden bg-white`}>
            <title>Rayda Engineering Roadmap</title>

            {/* Header / Nav */}
            <div className="absolute top-0 left-0 w-full p-4 md:p-8 bg-white border-b flex justify-between items-center z-50">
                <div className="flex items-center gap-3">
                    <span className="text-xl font-black uppercase tracking-tighter">Rayda <span className="text-[#101d30]">Engineering</span></span>
                </div>
                <div className="flex items-center gap-6">
                    <div className="hidden md:flex gap-1">
                        {Array.from({ length: totalSlides }).map((_, i) => (
                            <div
                                key={i}
                                className={`h-1 transition-all duration-300 rounded-full ${i === currentSlide ? 'w-8 bg-teal-600' : 'w-2 bg-slate-200'}`}
                            />
                        ))}
                    </div>
                    <div className="hidden sm:block px-4 py-2 bg-violet-50 border border-slate-200 rounded-xl text-[10px] font-black uppercase tracking-widest text-slate-600">
                        Strategic Roadmap
                    </div>
                </div>
            </div>

            {/* Content Area */}
            <main className="relative w-full h-full">
                {slides.map((slide, index) => {
                    const isActive = currentSlide === index;

                    if (slide.type === 'title') {
                        return (
                            <Slide key={index} isActive={isActive} direction={direction}>
                                <div className="max-w-4xl text-center space-y-8">
                                    <div className={`${styles.ticket} mb-4 animate-in fade-in zoom-in duration-1000`}>
                                        Strategic Planning Q1 2026
                                    </div>
                                    <h1 className="text-[11vw] md:text-8xl font-black tracking-tighter leading-none">
                                        Rayda <span className="text-[#101d30]">Engineering</span> <br /> Roadmap<span className="text-primary">.</span>
            </h1>
                                    <p className="text-xl md:text-2xl text-slate-600 font-medium max-w-2xl mx-auto leading-relaxed">
                                        Powering global commerce with robust remote & vendor infrastructure.
                                    </p>
                                    <div className="pt-8">
                                        <button onClick={nextSlide} className="group flex items-center gap-3 mx-auto bg-[#101d30] text-white px-8 py-4 rounded-2xl font-black uppercase tracking-widest text-sm hover:bg-teal-800 transition-all transform active:scale-95">
                                            Begin Presentation
                                            <ChevronRight className="size-5 group-hover:translate-x-1 transition-transform" />
                                        </button>
                                    </div>
                                </div>
                            </Slide>
                        );
                    }

                    if (slide.type === 'section') {
                        return <SectionSlide key={index} isActive={isActive} direction={direction} title={slide.title!} subtitle={slide.subtitle!} />;
                    }

                    if (slide.type === 'roadmap') {
                        return (
                            <Slide key={index} isActive={isActive} direction={direction}>
                                <div className="max-w-7xl w-full space-y-8">
                                    <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 px-4">
                                        <div className="space-y-4">
                                            <span className="text-teal-800 font-black uppercase tracking-[0.3em] text-xs">{slide.portal} Portal Phase</span>
                                            <h2 className="text-4xl md:text-6xl font-black tracking-tighter">{slide.month} <span className="text-[#101d30]">{slide.title}</span><span className="text-primary">.</span></h2>
                                        </div>
                                        <div className="flex items-center gap-3 px-6 py-3 bg-slate-50 border border-slate-200 rounded-3xl">
                                            <span className="font-black uppercase text-xs tracking-widest text-slate-600">Status:</span>
                                            <StatusBadge status={slide.status!} />
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                        {slide.items?.map((item, i) => (
                                            <div key={i} className="p-6 rounded-3xl odd:bg-teal-50 even:bg-violet-50 border border-slate-200 space-y-4 hover:bg-teal-50 transition-all group">
                                                <div className="size-12 rounded-2xl bg-primary/10 flex items-center justify-center text-teal-800 group-hover:scale-110 transition-transform">
                                                    <item.icon className="size-6" />
                                                </div>
                                                <h3 className="text-xl font-bold uppercase leading-tight">{item.title}</h3>
                                                <p className="text-slate-600 text-sm font-medium leading-relaxed">{item.desc}</p>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </Slide>
                        );
                    }

                    if (slide.type === 'closing') {
                        return (
                            <Slide key={index} isActive={isActive} direction={direction}>
                                <div className="max-w-4xl text-center space-y-8">
                                    <h2 className="text-5xl md:text-7xl font-black tracking-tighter leading-none">
                                        Engineering <span className="text-[#101d30]">Excellence</span><span className="text-primary">.</span>
                                            </h2>
                                    <p className="text-xl md:text-2xl text-slate-600 font-medium leading-relaxed">
                                        Committed to delivering a high-integrity, global-first ecosystem for Q1 2026.
                                    </p>
                                    <div className="flex flex-col md:flex-row gap-6 justify-center pt-8">
                                        <button onClick={restart} className="px-10 py-5 bg-[#101d30] text-white rounded-3xl font-black uppercase tracking-widest text-sm hover:bg-teal-800 transition-all transform hover:scale-105">
                                            Restart Presentation
                                        </button>
                                        <button className="px-10 py-5 bg-slate-100 backdrop-blur-xl border border-slate-200 text-[#101d30] rounded-3xl font-black uppercase tracking-widest text-sm hover:bg-slate-100 transition-all">
                                            Download Roadmap PDF
                                        </button>
                                    </div>
                                    <div className="pt-20 text-xs font-black uppercase tracking-[0.5em] text-slate-600">
                                        Rayda Q1 Strategic Roadmap • Confidential
                                    </div>
                                </div>
                            </Slide>
                        );
                    }

                    return null;
                })}
            </main>

            <DeckControls current={currentSlide} total={totalSlides} previous={prevSlide} next={nextSlide} />
        </div>
    );
};

export default RoadmapPresentation;

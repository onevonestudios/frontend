"use client";

import React, { useState, useEffect } from "react";
import {
    ChevronLeft,
    ChevronRight,
    Maximize,
    Calendar,
    CheckCircle2,
    Clock,
    Zap,
    Users,
    TrendingUp,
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
        <div className={`absolute inset-0 w-full h-full flex flex-col items-center justify-center p-8 md:p-20 transition-all duration-700 ease-out ${direction > 0 ? 'animate-in fade-in slide-in-from-right-20' : 'animate-in fade-in slide-in-from-left-20'
            }`}>
            {children}
        </div>
    );
};

const StatusBadge = ({ status }: { status: string }) => {
    const isLaunched = status === "Launched" || status === "Done";
    const isInProgress = status === "In Progress";
    return (
        <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${isLaunched ? 'bg-primary/20 text-primary border border-primary/20' :
            isInProgress ? 'bg-blue-500/20 text-blue-400 border border-blue-500/20' :
                'bg-white/10 text-white/60 border border-white/10'
            }`}>
            {status}
        </span>
    );
};

const SectionSlide = ({ title, subtitle, isActive, direction }: { title: string, subtitle: string, isActive: boolean, direction: number }) => (
    <Slide isActive={isActive} direction={direction}>
        <div className="text-center space-y-6">
            <span className="text-primary font-black uppercase tracking-[0.4em] text-xs">Section Phase</span>
            <h2 className="text-7xl md:text-9xl font-black tracking-tighter uppercase font-heading leading-tight">{title}</h2>
            <p className="text-xl md:text-2xl text-slate-400 font-medium font-display max-w-2xl mx-auto">{subtitle}</p>
        </div>
    </Slide>
);

const RoadmapPresentation = () => {
    const [currentSlide, setCurrentSlide] = useState(0);
    const [direction, setDirection] = useState(0);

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

    const nextSlide = () => {
        if (currentSlide < totalSlides - 1) {
            setDirection(1);
            setCurrentSlide(prev => prev + 1);
        }
    };

    const prevSlide = () => {
        if (currentSlide > 0) {
            setDirection(-1);
            setCurrentSlide(prev => prev - 1);
        }
    };

    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === "ArrowRight" || e.key === " " || e.key === "Enter") nextSlide();
            if (e.key === "ArrowLeft" || e.key === "Backspace") prevSlide();
        };
        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, [currentSlide]);

    return (
        <div className="fixed inset-0 bg-[#0a0c10] text-white font-sans overflow-hidden selection:bg-primary selection:text-white">
            <title>Rayda Engineering Roadmap</title>

            {/* Background Elements */}
            <div className="absolute inset-0 pointer-events-none overflow-hidden">
                <div className="absolute top-[-10%] right-[-10%] w-[50%] h-[50%] bg-primary/5 blur-[120px] rounded-full" />
                <div className="absolute bottom-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-500/5 blur-[100px] rounded-full" />
                <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-5" />
            </div>

            {/* Header / Nav */}
            <div className="absolute top-0 left-0 w-full p-8 flex justify-between items-center z-50">
                <div className="flex items-center gap-3">
                    <span className="text-xl font-black uppercase tracking-tighter font-heading">Rayda <span className="text-primary italic">Engineering</span></span>
                </div>
                <div className="flex items-center gap-6">
                    <div className="hidden md:flex gap-1">
                        {Array.from({ length: totalSlides }).map((_, i) => (
                            <div
                                key={i}
                                className={`h-1 transition-all duration-300 rounded-full ${i === currentSlide ? 'w-8 bg-primary' : 'w-2 bg-white/20'}`}
                            />
                        ))}
                    </div>
                    <div className="px-4 py-2 bg-white/5 border border-white/10 rounded-xl text-[10px] font-black uppercase tracking-widest text-white/40">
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
                                    <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 text-primary text-xs font-black uppercase tracking-[0.2em] border border-primary/20 mb-4 animate-in fade-in zoom-in duration-1000">
                                        Strategic Planning Q1 2026
                                    </div>
                                    <h1 className="text-7xl md:text-9xl font-black tracking-tighter uppercase leading-[0.85] font-heading">
                                        Rayda <span className="text-primary italic">Engineering</span> <br /> Roadmap
                                    </h1>
                                    <p className="text-xl md:text-2xl text-slate-400 font-medium max-w-2xl mx-auto font-display leading-relaxed">
                                        Powering global commerce with robust remote & vendor infrastructure.
                                    </p>
                                    <div className="pt-8">
                                        <button onClick={nextSlide} className="group flex items-center gap-3 mx-auto bg-white text-black px-8 py-4 rounded-2xl font-black uppercase tracking-widest text-sm hover:bg-primary hover:text-white transition-all transform active:scale-95">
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
                                <div className="max-w-7xl w-full space-y-12">
                                    <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 px-4">
                                        <div className="space-y-4">
                                            <span className="text-primary font-black uppercase tracking-[0.3em] text-xs">{slide.portal} Portal Phase</span>
                                            <h2 className="text-6xl md:text-8xl font-black tracking-tighter uppercase font-heading">{slide.month} <span className="text-primary italic">{slide.title}</span></h2>
                                        </div>
                                        <div className="flex items-center gap-3 px-6 py-3 bg-white/5 border border-white/10 rounded-3xl">
                                            <span className="font-black uppercase text-xs tracking-widest text-white/60">Status:</span>
                                            <StatusBadge status={slide.status!} />
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                        {slide.items?.map((item, i) => (
                                            <div key={i} className="p-8 rounded-[40px] bg-white/5 border border-white/10 space-y-6 hover:bg-white/10 transition-all group">
                                                <div className="size-12 rounded-2xl bg-primary/10 flex items-center justify-center text-primary group-hover:scale-110 transition-transform">
                                                    <item.icon className="size-6" />
                                                </div>
                                                <h3 className="text-xl font-bold font-heading uppercase leading-tight">{item.title}</h3>
                                                <p className="text-slate-400 text-sm font-display font-medium leading-relaxed">{item.desc}</p>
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
                                <div className="max-w-4xl text-center space-y-12">
                                    <h2 className="text-5xl md:text-7xl font-black tracking-tighter uppercase font-heading leading-none">
                                        Engineering <span className="text-primary italic">Excellence</span>
                                    </h2>
                                    <p className="text-xl md:text-2xl text-slate-400 font-medium font-display leading-relaxed">
                                        Committed to delivering a high-integrity, global-first ecosystem for Q1 2026.
                                    </p>
                                    <div className="flex flex-col md:flex-row gap-6 justify-center pt-8">
                                        <button onClick={() => setCurrentSlide(0)} className="px-10 py-5 bg-white text-black rounded-3xl font-black uppercase tracking-widest text-sm hover:bg-primary hover:text-white transition-all transform hover:scale-105">
                                            Restart Presentation
                                        </button>
                                        <button className="px-10 py-5 bg-white/10 backdrop-blur-xl border border-white/20 text-white rounded-3xl font-black uppercase tracking-widest text-sm hover:bg-white/20 transition-all">
                                            Download Roadmap PDF
                                        </button>
                                    </div>
                                    <div className="pt-20 text-xs font-black uppercase tracking-[0.5em] text-white/40">
                                        Rayda Q1 Strategic Roadmap • Confidential
                                    </div>
                                </div>
                            </Slide>
                        );
                    }

                    return null;
                })}
            </main>

            {/* Footer Navigation */}
            <div className="absolute bottom-0 left-0 w-full p-8 flex justify-between items-center z-50">
                <div className="text-xs font-black uppercase tracking-widest text-white/40 font-heading">
                    Slide {currentSlide + 1} <span className="mx-2">/</span> {totalSlides}
                </div>
                <div className="flex gap-4">
                    <button
                        onClick={prevSlide}
                        disabled={currentSlide === 0}
                        className="size-14 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center hover:bg-white/10 transition-all disabled:opacity-20 disabled:cursor-not-allowed group"
                    >
                        <ChevronLeft className="size-6 text-white group-hover:-translate-x-1 transition-transform" />
                    </button>
                    <button
                        onClick={nextSlide}
                        disabled={currentSlide === totalSlides - 1}
                        className="size-14 rounded-2xl bg-primary flex items-center justify-center shadow-xl shadow-primary/20 hover:scale-105 active:scale-95 transition-all group"
                    >
                        <ChevronRight className="size-6 text-white group-hover:translate-x-1 transition-transform" />
                    </button>
                </div>
            </div>
        </div>
    );
};

export default RoadmapPresentation;

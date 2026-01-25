"use client";

import Link from "next/link";
import Image from "next/image";
import { User, Wallet, Bell } from "lucide-react";

interface DashboardHeaderProps {
    user: any;
    isUserLoading: boolean;
    isNewUser: boolean;
}

export function DashboardHeader({ user, isUserLoading, isNewUser }: DashboardHeaderProps) {
    return (
        <header className="sticky top-0 z-10 flex items-center justify-between px-8 py-4 bg-card/60 backdrop-blur-lg border-b border-border/30">
            <div className="flex items-center gap-6">
                {/* Empty left side for now, can be used for page titles */}
            </div>
            <div className="flex items-center gap-4">
                <div className="flex items-center gap-2 bg-card px-4 py-1.5 rounded-xl border border-border/50 shadow-sm">
                    <Wallet className="size-5 text-primary" />
                    <span className="text-sm font-bold">$1,250.00</span>
                </div>
                <button className="p-2 rounded-xl bg-card text-muted-foreground hover:text-foreground border border-border/50 shadow-sm transition-all">
                    <Bell className="size-5" />
                </button>
                <div className="h-8 w-px bg-border mx-2" />
                <div className="flex items-center gap-3 pl-2">
                    <div className="text-right">
                        <p className="text-sm font-bold">
                            {isUserLoading ? "Loading..." : user?.profile?.displayName || "Player"}
                        </p>
                        <p className="text-[10px] text-primary font-extrabold uppercase tracking-wider">
                            {isNewUser ? "Starting Journey" : "Online"}
                        </p>
                    </div>
                    {user?.profile?.avatarUrl ? (
                        <Image
                            src={user.profile.avatarUrl}
                            alt={user.profile.displayName || "Avatar"}
                            width={40}
                            height={40}
                            className="h-10 w-10 rounded-xl border-2 border-primary shadow-md object-cover"
                        />
                    ) : (
                        <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-primary to-accent border-2 border-primary shadow-md flex items-center justify-center">
                            <User className="size-5 text-primary-foreground" />
                        </div>
                    )}
                </div>
            </div>
        </header>
    );
}

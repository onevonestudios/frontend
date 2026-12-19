"use client";

import { AccessTicket, TicketLink } from "@/app/auth/AccessTicket";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export default function VerifySuccessPage() {
    const router = useRouter();
    const [timeLeft, setTimeLeft] = useState(5);

    useEffect(() => {
        const timer = setInterval(() => {
            setTimeLeft((prev) => {
                if (prev <= 1) {
                    clearInterval(timer);
                    router.push("/dashboard");
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);

        return () => clearInterval(timer);
    }, [router]);

    return (
        <AccessTicket label="Player registration" title="Email verified">
            <p>Your account is ready. We’ll take you to your dashboard in <strong role="timer">{timeLeft}s</strong>.</p>
            <TicketLink href="/dashboard">Go to dashboard</TicketLink>
        </AccessTicket>
    );
}

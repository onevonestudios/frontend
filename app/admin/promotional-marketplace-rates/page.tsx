"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function AdminPromotionalMarketplaceRatesPage() {
    const router = useRouter();

    useEffect(() => {
        router.replace("/admin/promotional-cards?tab=rates");
    }, [router]);

    return null;
}

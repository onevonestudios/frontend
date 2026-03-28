/**
 * Dummy data for /store when the API is unreachable or for UI preview.
 * Gated by isDummyDataEnabled() — never used in production.
 */

import type {
    PromotionalCardCatalogItem,
    MarketplaceListingDto,
} from "@/lib/redux/features/promotional-cards/promotionalCardsApiSlice";
import { isDummyDataEnabled } from "./dashboard";

export { isDummyDataEnabled };

function daysAgoIso(days: number): string {
    return new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString();
}

// ─────────────────────────────────────────────────────────────────────────────
// Official Drop Catalog (store SKUs)
// ─────────────────────────────────────────────────────────────────────────────

export const DUMMY_PROMO_CATALOG: PromotionalCardCatalogItem[] = [
    {
        id: "dummy-sku-champions-league",
        skillTier: "ELITE",
        tierType: "LEAGUE",
        label: "Champions League Pass",
        isActive: true,
        storeSkus: [
            { id: "dummy-sku-champions-league-active", priceCents: 9999, currency: "USD", isActive: true },
        ],
    },
    {
        id: "dummy-sku-elite-premier",
        skillTier: "ELITE",
        tierType: "PREMIER",
        label: "Elite · Premier Pass",
        isActive: true,
        storeSkus: [
            { id: "dummy-sku-elite-premier-active", priceCents: 4999, currency: "USD", isActive: true },
        ],
    },
    {
        id: "dummy-sku-advanced-conference",
        skillTier: "ADVANCED",
        tierType: "CONFERENCE",
        label: "Advanced · Conference Pass",
        isActive: true,
        storeSkus: [
            { id: "dummy-sku-advanced-conference-active", priceCents: 2499, currency: "USD", isActive: true },
        ],
    },
    {
        id: "dummy-sku-intermediate-regional",
        skillTier: "INTERMEDIATE",
        tierType: "REGIONAL",
        label: "Intermediate · Regional Pass",
        isActive: true,
        storeSkus: [
            { id: "dummy-sku-intermediate-regional-active", priceCents: 1499, currency: "USD", isActive: true },
        ],
    },
    {
        id: "dummy-sku-intermediate-academy",
        skillTier: "INTERMEDIATE",
        tierType: "ACADEMY",
        label: "Intermediate · Academy Pass",
        isActive: true,
        storeSkus: [
            { id: "dummy-sku-intermediate-academy-active", priceCents: 999, currency: "USD", isActive: true },
        ],
    },
    {
        id: "dummy-sku-advanced-premier",
        skillTier: "ADVANCED",
        tierType: "PREMIER",
        label: "Advanced · Premier Pass",
        isActive: true,
        storeSkus: [
            { id: "dummy-sku-advanced-premier-active", priceCents: 3499, currency: "USD", isActive: true },
        ],
    },
];

// ─────────────────────────────────────────────────────────────────────────────
// Community Marketplace Listings (player-to-player)
// ─────────────────────────────────────────────────────────────────────────────

export const DUMMY_MARKETPLACE_LISTINGS: MarketplaceListingDto[] = [
    {
        id: "dummy-market-elite-premier",
        priceCents: 5200,
        currency: "usd",
        status: "ACTIVE",
        createdAt: daysAgoIso(1),
        listingEndsAt: new Date(Date.now() + 36 * 60 * 60 * 1000).toISOString(),
        cardInstance: {
            id: "dummy-market-card-1",
            skillTier: "ELITE",
            tierType: "PREMIER",
            verificationCode: "MKT-EP-0001",
            valueCents: 4999,
            catalog: { label: "Elite · Premier Pass" },
        },
        seller: {
            id: "dummy-seller-001",
            profile: {
                displayName: "ShadowStriker_X",
                avatarUrl: null,
                bio: "Elite division grinder · EST · looking for ranked scrims.",
            },
        },
    },
    {
        id: "dummy-market-advanced-conference",
        priceCents: 2750,
        currency: "usd",
        status: "ACTIVE",
        createdAt: daysAgoIso(2),
        listingEndsAt: null,
        cardInstance: {
            id: "dummy-market-card-2",
            skillTier: "ADVANCED",
            tierType: "CONFERENCE",
            verificationCode: "MKT-AC-0002",
            valueCents: 2499,
            catalog: { label: "Advanced · Conference Pass" },
        },
        seller: {
            id: "dummy-seller-002",
            profile: {
                displayName: "CyberKnight99",
                avatarUrl: null,
                bio: "Conference main — two seasons top 8.",
            },
        },
    },
    {
        id: "dummy-market-intermediate-regional",
        priceCents: 1650,
        currency: "usd",
        status: "ACTIVE",
        createdAt: daysAgoIso(3),
        listingEndsAt: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString(),
        cardInstance: {
            id: "dummy-market-card-3",
            skillTier: "INTERMEDIATE",
            tierType: "REGIONAL",
            verificationCode: "MKT-IR-0003",
            valueCents: 1499,
            catalog: { label: "Intermediate · Regional Pass" },
        },
        seller: {
            id: "dummy-seller-003",
            profile: { displayName: "VelocityKing", avatarUrl: null, bio: "Regional specialist." },
        },
    },
    {
        id: "dummy-market-champions-league",
        priceCents: 10500,
        currency: "usd",
        status: "ACTIVE",
        createdAt: daysAgoIso(0),
        listingEndsAt: null,
        cardInstance: {
            id: "dummy-market-card-4",
            skillTier: "ELITE",
            tierType: "LEAGUE",
            verificationCode: "MKT-CL-0004",
            valueCents: 9999,
            catalog: { label: "Champions League Pass" },
        },
        seller: {
            id: "dummy-seller-004",
            profile: {
                displayName: "NeonPhantom",
                avatarUrl: null,
                bio: "Champions qualifier — selling spare CL pass.",
            },
        },
    },
    {
        id: "dummy-market-advanced-premier",
        priceCents: 3750,
        currency: "usd",
        status: "ACTIVE",
        createdAt: daysAgoIso(5),
        listingEndsAt: new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString(),
        cardInstance: {
            id: "dummy-market-card-5",
            skillTier: "ADVANCED",
            tierType: "PREMIER",
            verificationCode: "MKT-AP-0005",
            valueCents: 3499,
            catalog: { label: "Advanced · Premier Pass" },
        },
        seller: {
            id: "dummy-seller-005",
            profile: { displayName: "IronClampz", avatarUrl: null, bio: "Premier climb last season." },
        },
    },
    {
        id: "dummy-market-intermediate-academy",
        priceCents: 1100,
        currency: "usd",
        status: "ACTIVE",
        createdAt: daysAgoIso(4),
        listingEndsAt: null,
        cardInstance: {
            id: "dummy-market-card-6",
            skillTier: "INTERMEDIATE",
            tierType: "ACADEMY",
            verificationCode: "MKT-IA-0006",
            valueCents: 999,
            catalog: { label: "Intermediate · Academy Pass" },
        },
        seller: {
            id: "dummy-seller-006",
            profile: { displayName: "PixelRaider", avatarUrl: null, bio: "Academy flex · OCE." },
        },
    },
];

// ─────────────────────────────────────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────────────────────────────────────

export function getDummyPromoCatalog(): PromotionalCardCatalogItem[] {
    return DUMMY_PROMO_CATALOG;
}

export function getDummyMarketplaceListings(): MarketplaceListingDto[] {
    return DUMMY_MARKETPLACE_LISTINGS;
}

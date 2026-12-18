/**
 * Dummy data for /dashboard/promotional-cards when the API has no data or for UI preview.
 * Gated by isDummyDataEnabled() — never used in production.
 */

import type {
    PromotionalCardInstanceDto,
    MarketplaceListingDto,
} from "@/lib/redux/features/promotional-cards/promotionalCardsApiSlice";
import { isDummyDataEnabled } from "./dashboard";

export { isDummyDataEnabled };

function daysAgoIso(days: number): string {
    return new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString();
}

/** Fixed seller id for “other player” listings (Buy button visible for logged-in user). */
export const DUMMY_MARKETPLACE_SELLER_ID = "dummy-promo-seller-neon";

/**
 * Sample inventory: owned (listable), listed, reserved (pending checkout), consumed.
 */
export const DUMMY_MY_PROMOTIONAL_CARDS: PromotionalCardInstanceDto[] = [
    {
        id: "dummy-promo-card-champions",
        skillTier: "ELITE",
        tierType: "LEAGUE",
        verificationCode: "CHAMPION99",
        valueCoins: 10000,
        currency: "USD",
        status: "OWNED",
        provenance: "EARNED",
        sourceLeagueSeasonId: "dummy-league-season-elite",
        createdAt: daysAgoIso(2),
        catalog: { label: "Champions League Pass" },
        marketplaceListing: null,
        consumedByRegistration: null,
    },
    {
        id: "dummy-promo-card-owned",
        skillTier: "ADVANCED",
        tierType: "CONFERENCE",
        verificationCode: "QURWQU5DRU",
        valueCoins: 2500,
        currency: "USD",
        status: "OWNED",
        provenance: "EARNED",
        sourceLeagueSeasonId: "dummy-league-season-q1",
        createdAt: daysAgoIso(18),
        catalog: { label: "Advanced · Conference" },
        marketplaceListing: null,
        consumedByRegistration: null,
    },
    {
        id: "dummy-promo-card-listed",
        skillTier: "INTERMEDIATE",
        tierType: "REGIONAL",
        verificationCode: "SU5URVJNRU",
        valueCoins: 1500,
        currency: "USD",
        status: "LISTED",
        provenance: "PURCHASED_STORE",
        sourceLeagueSeasonId: null,
        createdAt: daysAgoIso(5),
        catalog: { label: "Intermediate · Regional" },
        marketplaceListing: {
            id: "dummy-listing-owned-by-me",
            priceCoins: 1680,
            status: "ACTIVE",
        },
        consumedByRegistration: null,
    },
    {
        id: "dummy-promo-card-reserved",
        skillTier: "INTERMEDIATE",
        tierType: "ACADEMY",
        verificationCode: "RSRV123456",
        valueCoins: 1200,
        currency: "USD",
        status: "RESERVED",
        provenance: "PURCHASED_MARKETPLACE",
        sourceLeagueSeasonId: null,
        createdAt: daysAgoIso(1),
        catalog: { label: "Intermediate · Academy" },
        marketplaceListing: null,
        consumedByRegistration: null,
    },
    {
        id: "dummy-promo-card-consumed",
        skillTier: "ELITE",
        tierType: "PREMIER",
        verificationCode: "EL1T3BURNED",
        valueCoins: 5000,
        currency: "USD",
        status: "RESERVED",
        provenance: "EARNED",
        sourceLeagueSeasonId: "dummy-league-season-elite",
        createdAt: daysAgoIso(60),
        catalog: { label: "Elite · Premier" },
        marketplaceListing: null,
        consumedByRegistration: {
            id: "dummy-reg-consumed",
            league: { id: "dummy-league-elite", name: "Premier Division One — 2026 Q1" },
        },
    },
];

const BASE_MARKETPLACE_LISTINGS: MarketplaceListingDto[] = [
    {
        id: "dummy-listing-elite-premier",
        priceCoins: 5200,
        currency: "usd",
        status: "ACTIVE",
        createdAt: daysAgoIso(3),
        listingEndsAt: new Date(Date.now() + 48 * 60 * 60 * 1000).toISOString(),
        cardInstance: {
            id: "dummy-card-on-market-1",
            skillTier: "ELITE",
            tierType: "PREMIER",
            verificationCode: "MKTP111111",
            valueCoins: 5000,
            catalog: { label: "Elite · Premier" },
        },
        seller: {
            id: DUMMY_MARKETPLACE_SELLER_ID,
            profile: { displayName: "ShadowStriker_X", avatarUrl: null },
        },
    },
    {
        id: "dummy-listing-adv-conf",
        priceCoins: 2750,
        currency: "usd",
        status: "ACTIVE",
        createdAt: daysAgoIso(1),
        listingEndsAt: null,
        cardInstance: {
            id: "dummy-card-on-market-2",
            skillTier: "ADVANCED",
            tierType: "CONFERENCE",
            verificationCode: "MKTP222222",
            valueCoins: 2500,
            catalog: { label: "Advanced · Conference" },
        },
        seller: {
            id: DUMMY_MARKETPLACE_SELLER_ID,
            profile: { displayName: "CyberKnight", avatarUrl: null },
        },
    },
];

/**
 * Marketplace rows other players are selling. When `viewerUserId` is set, appends a row
 * where you are the seller so “Cancel listing” is visible in the preview.
 */
export function getDummyMarketplaceListings(viewerUserId?: string): MarketplaceListingDto[] {
    if (!viewerUserId) {
        return [...BASE_MARKETPLACE_LISTINGS];
    }
    const yours: MarketplaceListingDto = {
        id: "dummy-listing-viewer-seller",
        priceCoins: 1800,
        currency: "usd",
        status: "ACTIVE",
        createdAt: daysAgoIso(0),
        listingEndsAt: null,
        cardInstance: {
            id: "dummy-card-viewer-selling",
            skillTier: "INTERMEDIATE",
            tierType: "REGIONAL",
            verificationCode: "MKTP333333",
            valueCoins: 1500,
            catalog: { label: "Intermediate · Regional" },
        },
        seller: {
            id: viewerUserId,
            profile: { displayName: "You", avatarUrl: null },
        },
    };
    return [...BASE_MARKETPLACE_LISTINGS, yours];
}

export function getDummyMyPromotionalCards(): PromotionalCardInstanceDto[] {
    return DUMMY_MY_PROMOTIONAL_CARDS;
}

import { apiSlice, transformResponse } from '../../api/apiSlice';

export interface PromotionalCardCatalogItem {
    id: string;
    skillTier: string;
    tierType: string;
    label: string | null;
    isActive: boolean;
    storeSkus: Array<{
        id: string;
        priceCents: number;
        currency: string;
        isActive: boolean;
    }>;
}

export interface PromotionalCardInstanceDto {
    id: string;
    skillTier: string;
    tierType: string;
    verificationCode: string;
    valueCents: number;
    currency: string;
    status: string;
    provenance: string;
    sourceLeagueSeasonId: string | null;
    createdAt: string;
    catalog?: { label: string | null };
    marketplaceListing?: {
        id: string;
        priceCents: number;
        status: string;
        listingEndsAt?: string | null;
    } | null;
    consumedByRegistration?: { id: string; league: { id: string; name: string } } | null;
}

export interface MarketplaceListingDto {
    id: string;
    priceCents: number;
    currency: string;
    status: string;
    createdAt: string;
    /** When the listing auto-ends if unsold (“listing window”); null = until sold or seller cancels */
    listingEndsAt: string | null;
    cardInstance: {
        id: string;
        skillTier: string;
        tierType: string;
        verificationCode: string;
        valueCents: number;
        catalog?: { label: string | null };
    };
    seller: {
        id: string;
        profile?: { displayName?: string | null; avatarUrl?: string | null; bio?: string | null } | null;
    };
}

export interface ListingQuoteDto {
    cardInstanceId: string;
    catalogLabel: string;
    referencePriceCents: number;
    listingMarginBps: number;
    minPriceCents: number;
    maxPriceCents: number;
    minPriceDollars: number;
    maxPriceDollars: number;
    maxListingWindowHours: number | null;
}

export interface AdminMarketplaceRateRowDto {
    catalogId: string;
    skillTier: string;
    tierType: string;
    label: string | null;
    rate: {
        id: string;
        referencePriceCents: number;
        listingMarginBps: number;
        maxListingWindowHours: number | null;
    } | null;
}

export type PromotionalCardVerifyResult =
    | { valid: false }
    | {
          valid: true;
          skillTier: string;
          tierType: string;
          status: string;
          provenance: string;
      };

export const promotionalCardsApiSlice = apiSlice.injectEndpoints({
    endpoints: (builder) => ({
        getPromotionalCardCatalog: builder.query<PromotionalCardCatalogItem[], void>({
            query: () => '/promotional-cards/catalog',
            transformResponse: transformResponse<PromotionalCardCatalogItem[]>,
            providesTags: ['PromotionalCards'],
        }),
        getMyPromotionalCards: builder.query<PromotionalCardInstanceDto[], void>({
            query: () => '/promotional-cards/me',
            transformResponse: transformResponse<PromotionalCardInstanceDto[]>,
            providesTags: ['PromotionalCards'],
        }),
        getPromotionalMarketplace: builder.query<MarketplaceListingDto[], void>({
            query: () => '/promotional-cards/marketplace',
            transformResponse: transformResponse<MarketplaceListingDto[]>,
            providesTags: ['PromotionalCards'],
        }),
        getListingQuote: builder.query<ListingQuoteDto, string>({
            query: (cardInstanceId) => `/promotional-cards/marketplace/listing-quote/${cardInstanceId}`,
            transformResponse: transformResponse<ListingQuoteDto>,
        }),
        getPromotionalCardVerification: builder.query<PromotionalCardVerifyResult, string>({
            query: (code) => `/promotional-cards/verify/${encodeURIComponent(code)}`,
            transformResponse: transformResponse<PromotionalCardVerifyResult>,
        }),
        checkoutPromotionalCardSku: builder.mutation<
            { orderId: string; clientSecret: string; paymentIntentId: string },
            { skuId: string }
        >({
            query: (body) => ({
                url: '/promotional-cards/store/checkout',
                method: 'POST',
                body,
            }),
            transformResponse: transformResponse<{
                orderId: string;
                clientSecret: string;
                paymentIntentId: string;
            }>,
            invalidatesTags: ['PromotionalCards', 'Wallet'],
        }),
        sendListingOtp: builder.mutation<
            { ok: true },
            { cardInstanceId: string; priceDollars: number; listingWindowHours?: number | null }
        >({
            query: (body) => ({
                url: '/promotional-cards/marketplace/listings/send-otp',
                method: 'POST',
                body,
            }),
            transformResponse: transformResponse<{ ok: true }>,
        }),
        confirmListing: builder.mutation<MarketplaceListingDto, { otp: string }>({
            query: (body) => ({
                url: '/promotional-cards/marketplace/listings/confirm',
                method: 'POST',
                body,
            }),
            transformResponse: transformResponse<MarketplaceListingDto>,
            invalidatesTags: ['PromotionalCards'],
        }),
        sendBuyOtp: builder.mutation<{ ok: true }, { listingId: string }>({
            query: ({ listingId }) => ({
                url: `/promotional-cards/marketplace/listings/${listingId}/buy/send-otp`,
                method: 'POST',
            }),
            transformResponse: transformResponse<{ ok: true }>,
        }),
        confirmBuyOtp: builder.mutation<
            { clientSecret: string; paymentIntentId: string },
            { listingId: string; otp: string }
        >({
            query: ({ listingId, otp }) => ({
                url: `/promotional-cards/marketplace/listings/${listingId}/buy/confirm`,
                method: 'POST',
                body: { otp },
            }),
            transformResponse: transformResponse<{ clientSecret: string; paymentIntentId: string }>,
            invalidatesTags: ['PromotionalCards', 'Wallet'],
        }),
        cancelMarketplaceListing: builder.mutation<void, string>({
            query: (listingId) => ({
                url: `/promotional-cards/marketplace/listings/${listingId}`,
                method: 'DELETE',
            }),
            invalidatesTags: ['PromotionalCards'],
        }),
        getAdminMarketplaceRates: builder.query<AdminMarketplaceRateRowDto[], void>({
            query: () => '/admin/promotional-cards/marketplace-rates',
            transformResponse: transformResponse<AdminMarketplaceRateRowDto[]>,
            providesTags: ['MarketplaceRates'],
        }),
        updateAdminMarketplaceRate: builder.mutation<
            unknown,
            {
                catalogId: string;
                referencePriceCents: number;
                listingMarginBps: number;
                maxListingWindowHours: number | null;
            }
        >({
            query: ({ catalogId, ...body }) => ({
                url: `/admin/promotional-cards/marketplace-rates/${catalogId}`,
                method: 'PUT',
                body,
            }),
            transformResponse: transformResponse<unknown>,
            invalidatesTags: ['MarketplaceRates', 'PromotionalCards'],
        }),
    }),
});

export const {
    useGetPromotionalCardCatalogQuery,
    useGetMyPromotionalCardsQuery,
    useGetPromotionalMarketplaceQuery,
    useGetListingQuoteQuery,
    useGetPromotionalCardVerificationQuery,
    useCheckoutPromotionalCardSkuMutation,
    useSendListingOtpMutation,
    useConfirmListingMutation,
    useSendBuyOtpMutation,
    useConfirmBuyOtpMutation,
    useCancelMarketplaceListingMutation,
    useGetAdminMarketplaceRatesQuery,
    useUpdateAdminMarketplaceRateMutation,
} = promotionalCardsApiSlice;

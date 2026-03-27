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
    marketplaceListing?: { id: string; priceCents: number; status: string } | null;
    consumedByRegistration?: { id: string; league: { id: string; name: string } } | null;
}

export interface MarketplaceListingDto {
    id: string;
    priceCents: number;
    currency: string;
    status: string;
    createdAt: string;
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
        profile?: { displayName?: string | null; avatarUrl?: string | null } | null;
    };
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
        checkoutMarketplaceListing: builder.mutation<
            { clientSecret: string; paymentIntentId: string },
            { listingId: string }
        >({
            query: ({ listingId }) => ({
                url: `/promotional-cards/marketplace/listings/${listingId}/checkout`,
                method: 'POST',
            }),
            transformResponse: transformResponse<{ clientSecret: string; paymentIntentId: string }>,
            invalidatesTags: ['PromotionalCards', 'Wallet'],
        }),
        createMarketplaceListing: builder.mutation<
            unknown,
            { cardInstanceId: string; priceCents: number }
        >({
            query: (body) => ({
                url: '/promotional-cards/marketplace/listings',
                method: 'POST',
                body,
            }),
            transformResponse: transformResponse<unknown>,
            invalidatesTags: ['PromotionalCards'],
        }),
        cancelMarketplaceListing: builder.mutation<void, string>({
            query: (listingId) => ({
                url: `/promotional-cards/marketplace/listings/${listingId}`,
                method: 'DELETE',
            }),
            invalidatesTags: ['PromotionalCards'],
        }),
    }),
});

export const {
    useGetPromotionalCardCatalogQuery,
    useGetMyPromotionalCardsQuery,
    useGetPromotionalMarketplaceQuery,
    useGetPromotionalCardVerificationQuery,
    useCheckoutPromotionalCardSkuMutation,
    useCheckoutMarketplaceListingMutation,
    useCreateMarketplaceListingMutation,
    useCancelMarketplaceListingMutation,
} = promotionalCardsApiSlice;

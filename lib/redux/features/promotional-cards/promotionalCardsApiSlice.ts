import { apiSlice, transformResponse } from '../../api/apiSlice';

export interface PromotionalCardCatalogItem {
    id: string;
    skillTier: string;
    tierType: string;
    label: string | null;
    isActive: boolean;
    storeSkus: Array<{
        id: string;
        priceCoins: number;
        currency: string;
        isActive: boolean;
    }>;
}

export interface AdminPromotionalCardCatalogItem {
    id: string;
    skillTier: string;
    tierType: string;
    label: string | null;
    isActive: boolean;
    createdAt: string;
    updatedAt: string;
    instanceCount: number;
    storeSku: {
        id: string;
        priceCoins: number;
        currency: string;
        isActive: boolean;
    } | null;
}

export interface AdminPromotionalCardCatalogPayload {
    skillTier: 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED' | 'ELITE';
    tierType: 'ACADEMY' | 'REGIONAL' | 'CONFERENCE' | 'PREMIER' | 'LEAGUE';
    label?: string | null;
    isActive?: boolean;
    priceCoins: number;
    currency?: string;
    skuActive?: boolean;
}

export interface UpdateAdminPromotionalCardCatalogPayload {
    label?: string | null;
    isActive?: boolean;
    priceCoins?: number;
    currency?: string;
    skuActive?: boolean;
}

export interface AdminPromotionalCardInstanceDto {
    id: string;
    skillTier: string;
    tierType: string;
    verificationCode: string;
    valueCoins: number;
    currency: string;
    status: string;
    provenance: string;
    createdAt: string;
    catalog?: { label: string | null } | null;
    user: {
        id: string;
        email?: string | null;
        profile?: { displayName?: string | null } | null;
    };
    marketplaceListing?: {
        id: string;
        priceCoins: number;
        currency: string;
        status: string;
        createdAt: string;
    } | null;
    consumedByRegistration?: {
        id: string;
        status: string;
        league: { id: string; name: string };
    } | null;
    sourceLeagueSeason?: {
        id: string;
        league: { id: string; name: string };
    } | null;
}

export interface AdminPromotionalMarketplaceListingDto {
    id: string;
    priceCoins: number;
    currency: string;
    status: string;
    createdAt: string;
    soldAt?: string | null;
    cancelledAt?: string | null;
    seller: {
        id: string;
        email?: string | null;
        profile?: { displayName?: string | null } | null;
    };
    buyer?: {
        id: string;
        email?: string | null;
        profile?: { displayName?: string | null } | null;
    } | null;
    cardInstance: {
        id: string;
        skillTier: string;
        tierType: string;
        verificationCode: string;
        valueCoins: number;
        status: string;
        catalog?: { label: string | null } | null;
        user: {
            id: string;
            email?: string | null;
            profile?: { displayName?: string | null } | null;
        };
    };
}

export interface AdminPromotionalCardStoreOrderDto {
    id: string;
    amountCents: number;
    currency: string;
    status: string;
    stripePaymentIntentId?: string | null;
    createdAt: string;
    updatedAt: string;
    user: {
        id: string;
        email?: string | null;
        profile?: { displayName?: string | null } | null;
    };
    sku: {
        id: string;
        priceCoins: number;
        currency: string;
        isActive: boolean;
        catalog: {
            id: string;
            skillTier: string;
            tierType: string;
            label?: string | null;
        };
    };
}

export interface PromotionalCardInstanceDto {
    id: string;
    skillTier: string;
    tierType: string;
    verificationCode: string;
    valueCoins: number;
    currency: string;
    status: string;
    provenance: string;
    sourceLeagueSeasonId: string | null;
    createdAt: string;
    catalog?: { label: string | null };
    marketplaceListing?: {
        id: string;
        priceCoins: number;
        status: string;
        listingEndsAt?: string | null;
    } | null;
    consumedByRegistration?: { id: string; league: { id: string; name: string } } | null;
}

export interface MarketplaceListingDto {
    id: string;
    priceCoins: number;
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
        valueCoins: number;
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
    referencePriceCoins: number;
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
        referencePriceCoins: number;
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
        getAdminPromotionalCardCatalog: builder.query<AdminPromotionalCardCatalogItem[], void>({
            query: () => '/promotional-cards/admin/catalog',
            transformResponse: transformResponse<AdminPromotionalCardCatalogItem[]>,
            providesTags: ['PromotionalCards'],
        }),
        getMyPromotionalCards: builder.query<PromotionalCardInstanceDto[], void>({
            query: () => '/promotional-cards/me',
            transformResponse: transformResponse<PromotionalCardInstanceDto[]>,
            providesTags: ['PromotionalCards'],
        }),
        getAdminPromotionalCardInstances: builder.query<AdminPromotionalCardInstanceDto[], void>({
            query: () => '/promotional-cards/admin/instances',
            transformResponse: transformResponse<AdminPromotionalCardInstanceDto[]>,
            providesTags: ['PromotionalCards'],
        }),
        getAdminPromotionalMarketplace: builder.query<AdminPromotionalMarketplaceListingDto[], void>({
            query: () => '/promotional-cards/admin/marketplace',
            transformResponse: transformResponse<AdminPromotionalMarketplaceListingDto[]>,
            providesTags: ['PromotionalCards'],
        }),
        getAdminPromotionalCardStoreOrders: builder.query<AdminPromotionalCardStoreOrderDto[], void>({
            query: () => '/promotional-cards/admin/store-orders',
            transformResponse: transformResponse<AdminPromotionalCardStoreOrderDto[]>,
            providesTags: ['PromotionalCards'],
        }),
        voidAdminPromotionalCardInstance: builder.mutation<AdminPromotionalCardInstanceDto, string>({
            query: (id) => ({
                url: `/promotional-cards/admin/instances/${id}/void`,
                method: 'PATCH',
            }),
            transformResponse: transformResponse<AdminPromotionalCardInstanceDto>,
            invalidatesTags: ['PromotionalCards'],
        }),
        cancelAdminPromotionalMarketplaceListing: builder.mutation<AdminPromotionalMarketplaceListingDto, string>({
            query: (id) => ({
                url: `/promotional-cards/admin/marketplace/${id}/cancel`,
                method: 'PATCH',
            }),
            transformResponse: transformResponse<AdminPromotionalMarketplaceListingDto>,
            invalidatesTags: ['PromotionalCards'],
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
        createAdminPromotionalCardCatalog: builder.mutation<
            AdminPromotionalCardCatalogItem,
            AdminPromotionalCardCatalogPayload
        >({
            query: (body) => ({
                url: '/promotional-cards/admin/catalog',
                method: 'POST',
                body,
            }),
            transformResponse: transformResponse<AdminPromotionalCardCatalogItem>,
            invalidatesTags: ['PromotionalCards'],
        }),
        updateAdminPromotionalCardCatalog: builder.mutation<
            AdminPromotionalCardCatalogItem,
            { id: string; body: UpdateAdminPromotionalCardCatalogPayload }
        >({
            query: ({ id, body }) => ({
                url: `/promotional-cards/admin/catalog/${id}`,
                method: 'PATCH',
                body,
            }),
            transformResponse: transformResponse<AdminPromotionalCardCatalogItem>,
            invalidatesTags: ['PromotionalCards'],
        }),
        deleteAdminPromotionalCardCatalog: builder.mutation<void, string>({
            query: (id) => ({
                url: `/promotional-cards/admin/catalog/${id}`,
                method: 'DELETE',
            }),
            invalidatesTags: ['PromotionalCards'],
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
            { cardInstanceId: string; priceCoins: number; listingWindowHours?: number | null }
        >({
            query: (body) => ({
                url: '/promotional-cards/marketplace/listings/send-otp',
                method: 'POST',
                body,
            }),
            transformResponse: transformResponse<{ ok: true }>,
        }),
        cancelPromotionalCardStoreOrder: builder.mutation<
            { deleted: boolean; fulfilled: boolean },
            string
        >({
            query: (orderId) => ({
                url: `/promotional-cards/store/orders/${orderId}`,
                method: 'DELETE',
            }),
            transformResponse: transformResponse<{ deleted: boolean; fulfilled: boolean }>,
            invalidatesTags: ['PromotionalCards', 'Wallet'],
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
            { listingId: string; priceCoins: number; platformFeeCoins: number },
            { listingId: string; otp: string }
        >({
            query: ({ listingId, otp }) => ({
                url: `/promotional-cards/marketplace/listings/${listingId}/buy/confirm`,
                method: 'POST',
                body: { otp },
            }),
            transformResponse: transformResponse<{ listingId: string; priceCoins: number; platformFeeCoins: number }>,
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
                referencePriceCoins: number;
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
        reverifyAdminPromotionalCardStoreOrder: builder.mutation<{ updated: boolean }, string>({
            query: (id) => ({
                url: `/promotional-cards/admin/store-orders/${id}/reverify`,
                method: 'PATCH',
            }),
            transformResponse: transformResponse<{ updated: boolean }>,
            invalidatesTags: ['PromotionalCards'],
        }),
    }),
});

export const {
    useGetPromotionalCardCatalogQuery,
    useGetAdminPromotionalCardCatalogQuery,
    useGetAdminPromotionalCardInstancesQuery,
    useGetAdminPromotionalMarketplaceQuery,
    useGetAdminPromotionalCardStoreOrdersQuery,
    useGetMyPromotionalCardsQuery,
    useGetPromotionalMarketplaceQuery,
    useGetListingQuoteQuery,
    useGetPromotionalCardVerificationQuery,
    useCreateAdminPromotionalCardCatalogMutation,
    useUpdateAdminPromotionalCardCatalogMutation,
    useDeleteAdminPromotionalCardCatalogMutation,
    useVoidAdminPromotionalCardInstanceMutation,
    useCancelAdminPromotionalMarketplaceListingMutation,
    useCheckoutPromotionalCardSkuMutation,
    useSendListingOtpMutation,
    useConfirmListingMutation,
    useSendBuyOtpMutation,
    useConfirmBuyOtpMutation,
    useCancelMarketplaceListingMutation,
    useGetAdminMarketplaceRatesQuery,
    useUpdateAdminMarketplaceRateMutation,
    useCancelPromotionalCardStoreOrderMutation,
    useReverifyAdminPromotionalCardStoreOrderMutation,
} = promotionalCardsApiSlice;

import { apiSlice, transformResponse } from '../../api/apiSlice';

export interface AuditLogItem {
    id: string;
    actorId: string;
    action: string;
    entityType: string | null;
    entityId: string | null;
    details: Record<string, unknown> | null;
    createdAt: string;
    /** Server-computed display name for the actor (preferred) */
    actorDisplayName?: string;
    actor?: {
        id: string;
        email: string | null;
        firstName?: string | null;
        lastName?: string | null;
        profile?: { displayName: string } | null;
    };
}

/** Get display name for audit actor: actorDisplayName (from backend) > profile displayName > firstName lastName > email > actorId */
export function getAuditActorName(item: AuditLogItem): string {
    if (item.actorDisplayName?.trim()) return item.actorDisplayName.trim();
    const a = item.actor;
    if (!a) return item.actorId;
    const fromProfile = a.profile?.displayName?.trim();
    if (fromProfile) return fromProfile;
    const fromName = [a.firstName, a.lastName].filter(Boolean).join(' ').trim();
    if (fromName) return fromName;
    if (a.email) return a.email;
    return item.actorId;
}

export interface GetAuditLogsParams {
    actorId?: string;
    action?: string;
    dateFrom?: string;
    dateTo?: string;
    limit?: number;
    offset?: number;
}

export interface AuditLogsResponse {
    data: AuditLogItem[];
    total: number;
}

export const auditApiSlice = apiSlice.injectEndpoints({
    endpoints: (builder) => ({
        getAuditLogById: builder.query<AuditLogItem, string>({
            query: (id) => `/audit/${id}`,
            transformResponse: (response: { status: boolean; data: AuditLogItem }) => {
                if (response.status && response.data) {
                    return response.data;
                }
                throw new Error('Failed to load audit log');
            },
            providesTags: (_result, _error, id) => [{ type: 'Audit', id }],
        }),

        getAuditLogs: builder.query<AuditLogsResponse, GetAuditLogsParams | void>({
            query: (params) => {
                const searchParams = new URLSearchParams();
                if (params?.actorId) searchParams.append('actorId', params.actorId);
                if (params?.action) searchParams.append('action', params.action);
                if (params?.dateFrom) searchParams.append('dateFrom', params.dateFrom);
                if (params?.dateTo) searchParams.append('dateTo', params.dateTo);
                if (params?.limit != null) searchParams.append('limit', params.limit.toString());
                if (params?.offset != null) searchParams.append('offset', params.offset.toString());
                const q = searchParams.toString();
                return `/audit${q ? `?${q}` : ''}`;
            },
            transformResponse: (response: { status: boolean; data: AuditLogsResponse }) => {
                if (response.status && response.data) {
                    return response.data;
                }
                throw new Error('Failed to load audit logs');
            },
            providesTags: ['Audit'],
        }),
    }),
});

export const { useGetAuditLogsQuery, useGetAuditLogByIdQuery } = auditApiSlice;

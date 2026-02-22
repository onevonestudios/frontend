import { apiSlice, transformResponse } from '../../api/apiSlice';

export interface AuditLogItem {
    id: string;
    actorId: string;
    action: string;
    entityType: string | null;
    entityId: string | null;
    details: Record<string, unknown> | null;
    createdAt: string;
    actor?: { id: string; email: string | null; profile?: { displayName: string } | null };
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

export const { useGetAuditLogsQuery } = auditApiSlice;

/**
 * Standard API response wrapper from backend
 */
export interface ApiResponse<T> {
    data: T;
    message: string;
    statusCode?: number;
}

/**
 * Paginated response wrapper
 */
export interface PaginatedResponse<T> {
    data: T[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
}

/**
 * Error response from backend
 */
export interface ApiError {
    message: string;
    error?: string;
    statusCode: number;
}

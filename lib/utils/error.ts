import { FetchBaseQueryError } from "@reduxjs/toolkit/query";
import { SerializedError } from "@reduxjs/toolkit";

/**
 * Type guard to check if error is a FetchBaseQueryError
 */
export function isFetchBaseQueryError(
    error: unknown
): error is FetchBaseQueryError {
    return typeof error === "object" && error != null && "status" in error;
}

/**
 * Type guard to check if error is a SerializedError
 */
export function isSerializedError(error: unknown): error is SerializedError {
    return typeof error === "object" && error != null && "message" in error;
}

/**
 * Interface for API error responses from our backend (Nest HttpExceptionFilter)
 */
interface ApiErrorResponse {
    message?: string | string[];
    error?: string;
    statusCode?: number;
    /** Zod pipe: { path, message }[]; class-validator sometimes uses string[] */
    errors?: Array<string | { path?: string; message?: string }>;
}

function messageFromApiErrorData(data: ApiErrorResponse): string | null {
    const { message: rawMessage, error: errStr, errors } = data;

    if (Array.isArray(rawMessage) && rawMessage.length > 0) {
        const strings = rawMessage.filter((m): m is string => typeof m === "string");
        if (strings.length === rawMessage.length) {
            return strings.join("; ");
        }
    }

    if (typeof rawMessage === "string" && rawMessage.trim()) {
        const base = rawMessage.trim();
        if (Array.isArray(errors) && errors.length > 0) {
            const parts = errors
                .map((e) => {
                    if (typeof e === "string") return e;
                    if (e && typeof e === "object" && typeof e.message === "string") {
                        const path = typeof e.path === "string" && e.path ? `${e.path}: ` : "";
                        return `${path}${e.message}`;
                    }
                    return null;
                })
                .filter((p): p is string => Boolean(p));
            if (parts.length > 0) {
                return `${base}: ${parts.join("; ")}`;
            }
        }
        return base;
    }

    if (typeof errStr === "string" && errStr.trim()) {
        return errStr.trim();
    }

    return null;
}

/**
 * Extract a user-friendly error message from RTK Query errors
 */
export function getErrorMessage(
    error: unknown,
    fallbackMessage = "An unexpected error occurred. Please try again."
): string | null {
    if (!error) return null;

    if (isFetchBaseQueryError(error)) {
        // Handle different FetchBaseQueryError shapes
        if ("data" in error && error.data) {
            const data = error.data as ApiErrorResponse;
            const fromBody = messageFromApiErrorData(data);
            if (fromBody) return fromBody;
        }
        if ("error" in error) {
            return error.error;
        }
        // Handle HTTP status codes (only when body did not include a message)
        if (typeof error.status === "number") {
            switch (error.status) {
                case 401:
                    return "Invalid credentials. Please check your email and password.";
                case 403:
                    return "You don't have permission to perform this action.";
                case 404:
                    return "The requested resource was not found.";
                case 409:
                    return "This action conflicts with existing data (for example, a duplicate record).";
                case 422:
                    return "Invalid input. Please check your data.";
                case 429:
                    return "Too many requests. Please wait a moment and try again.";
                case 500:
                    return "Server error. Please try again later.";
                default:
                    return fallbackMessage;
            }
        }
    }

    if (isSerializedError(error)) {
        return error.message || fallbackMessage;
    }

    return fallbackMessage;
}

/** Backend: UnauthorizedException('Please verify your email before logging in') */
export function isEmailVerificationRequiredError(message: string | null | undefined): boolean {
    if (!message) {
        return false;
    }

    const normalized = message.toLowerCase();
    return (
        normalized.includes("verify your email") &&
        (normalized.includes("logging in") || normalized.includes("log in"))
    );
}

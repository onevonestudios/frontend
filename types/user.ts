/**
 * User entity from backend
 */
export interface User {
    id: string;
    email: string;
    displayName: string;
    avatarUrl?: string;
    isVerified: boolean;
    createdAt: string;
    updatedAt: string;
}

/**
 * User profile with extended info
 */
export interface UserProfile extends User {
    bio?: string;
    country?: string;
    timezone?: string;
    linkedPlatforms?: PlatformLink[];
}

/**
 * Platform linking
 */
export interface PlatformLink {
    id: string;
    platform: "playstation" | "xbox" | "ea" | "twitch" | "discord";
    platformUserId: string;
    platformUsername: string;
    linkedAt: string;
}

/**
 * Auth response from login/register
 */
export interface AuthResponse {
    accessToken: string;
    /** Omitted when refresh JWT is only set as HttpOnly cookie */
    refreshToken?: string;
    user: User;
}

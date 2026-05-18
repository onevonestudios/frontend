/** JWT access token kept only in JS memory (not localStorage or cookies). */

let memoryAccessToken: string | null = null;

export function setMemoryAccessToken(token: string | null): void {
    memoryAccessToken = token;
}

export function getMemoryAccessToken(): string | null {
    return memoryAccessToken;
}

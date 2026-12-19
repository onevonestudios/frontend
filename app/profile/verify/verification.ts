export function activeVersion(versions: readonly { code: string }[], selected: string) {
    return versions.some(version => version.code === selected) ? selected : versions[0]?.code ?? "";
}

export function verificationError(error: unknown) {
    const failure = error as { data?: { message?: unknown }; message?: unknown } | null;
    const message = failure?.data?.message || failure?.message;
    return typeof message === "string" && message ? message : "Failed to submit";
}

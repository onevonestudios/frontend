/**
 * API payloads often store absolute links built with the server’s FRONTEND_URL at write time
 * (e.g. production). For in-app navigation, rewrite those to a path so Next.js stays on the
 * current deployment (localhost, preview, etc.) using NEXT_PUBLIC_SITE_URL as the app origin.
 */
export function resolveAppLinkHref(href: string | null | undefined): string {
    if (href == null || href === "" || href === "#") {
        return href ?? "#";
    }
    if (href.startsWith("/")) {
        return href;
    }

    const site = process.env.NEXT_PUBLIC_SITE_URL;
    let siteOrigin: string | null = null;
    if (site) {
        try {
            siteOrigin = new URL(site).origin;
        } catch {
            siteOrigin = null;
        }
    }

    /** Origins that should be treated as this app (not external redirects). */
    const appOrigins = new Set<string>(["https://onevonestudios.com", "https://www.onevonestudios.com"]);
    if (siteOrigin) {
        appOrigins.add(siteOrigin);
    }

    try {
        const parsed = new URL(href);
        if (appOrigins.has(parsed.origin)) {
            return `${parsed.pathname}${parsed.search}${parsed.hash}`;
        }
    } catch {
        return href;
    }

    return href;
}

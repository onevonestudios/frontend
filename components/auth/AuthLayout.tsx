interface AuthLayoutProps {
    children: React.ReactNode;
}

/**
 * Shared layout for auth pages with centered content and copyright footer
 */
export function AuthLayout({ children }: AuthLayoutProps) {
    return (
        <div className="min-h-screen bg-background flex flex-col items-center justify-center px-4 py-8">
            {children}
            <p className="mt-6 text-sm text-muted-foreground">
                © {new Date().getFullYear()} oneVoneStudios. All Rights Reserved.
            </p>
        </div>
    );
}

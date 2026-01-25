import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface AuthCardProps {
    title: React.ReactNode;
    description?: string;
    children: React.ReactNode;
    footer?: React.ReactNode;
    className?: string;
}

/**
 * Consistent card layout for auth pages
 */
export function AuthCard({ title, description, children, footer, className }: AuthCardProps) {
    return (
        <Card className={cn("w-full max-w-md shadow-xl", className)}>
            <CardHeader className="text-center">
                <CardTitle className="text-3xl font-bold font-heading uppercase tracking-tight">
                    {title}
                </CardTitle>
                {description && <CardDescription>{description}</CardDescription>}
            </CardHeader>
            <CardContent className="space-y-6">{children}</CardContent>
            {footer && <CardFooter className="justify-center">{footer}</CardFooter>}
        </Card>
    );
}

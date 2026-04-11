"use client";

import { useEffect } from "react";
import { useTheme } from "next-themes";
import { Toaster as Sonner, toast, useSonner } from "sonner";

type ToasterProps = React.ComponentProps<typeof Sonner>;

const MAX_TOASTS = 3;

/**
 * Sonner prepends newest first; dismiss anything beyond the first MAX_TOASTS so old toasts
 * are removed instead of piling up invisibly.
 */
function SonnerMaxToastsEnforcer() {
  const { toasts } = useSonner();
  useEffect(() => {
    if (toasts.length <= MAX_TOASTS) return;
    for (const t of toasts.slice(MAX_TOASTS)) {
      toast.dismiss(t.id);
    }
  }, [toasts]);
  return null;
}

const Toaster = ({ ...props }: ToasterProps) => {
  const { theme = "system" } = useTheme();

  return (
    <>
      <SonnerMaxToastsEnforcer />
      <Sonner
        theme={theme as ToasterProps["theme"]}
        className="toaster group"
        expand
        visibleToasts={MAX_TOASTS}
        toastOptions={{
          classNames: {
            // Base toast styles (applied to all)
            toast:
              "group toast group-[.toaster]:shadow-lg group-[.toaster]:border",
            description: "group-[.toast]:opacity-90",
            actionButton: "group-[.toast]:bg-white",
            cancelButton: "group-[.toast]:bg-black/20 group-[.toast]:text-white",
            // Success toast - uses primary color
            success:
              "group-[.toaster]:bg-primary group-[.toaster]:text-primary-foreground group-[.toaster]:border-primary",
            // Error toast - uses #ff4747
            error:
              "group-[.toaster]:bg-[#ff4747] group-[.toaster]:text-white group-[.toaster]:border-[#ff4747]",
          },
        }}
        {...props}
      />
    </>
  );
};

export { Toaster, toast };

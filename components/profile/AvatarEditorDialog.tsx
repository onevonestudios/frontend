"use client";

import { useRef, useState, useMemo } from "react";
import { ImagePlus, Loader2, Sparkles, Trash2, Upload } from "lucide-react";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
    useGetAvatarPresetsQuery,
    useUpdateProfileMutation,
    useUploadAvatarMutation,
} from "@/lib/redux/features/users/usersApiSlice";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { getLocalAvatarPresets } from "@/lib/avatar-presets-fallback";

type AvatarEditorDialogProps = {
    open: boolean;
    onOpenChange: (open: boolean) => void;
};

export function AvatarEditorDialog({ open, onOpenChange }: AvatarEditorDialogProps) {
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [preview, setPreview] = useState<string | null>(null);
    const [pendingFile, setPendingFile] = useState<File | null>(null);

    const [pendingPreset, setPendingPreset] = useState<string | null>(null);

    const { data: serverPresets, isLoading: presetsQueryLoading } = useGetAvatarPresetsQuery(undefined, {
        skip: !open,
    });

    const localPresets = useMemo(() => getLocalAvatarPresets(), []);

    /** Prefer API (correct FRONTEND_URL); if missing or failed, use same-origin static assets. */
    const presets =
        serverPresets && serverPresets.length > 0
            ? serverPresets
            : localPresets;

    /** Only spin if we have nothing to show yet (no API data and no static fallback — should not happen on client). */
    const presetsLoading = presetsQueryLoading && presets.length === 0;
    const [uploadAvatar, { isLoading: uploading }] = useUploadAvatarMutation();
    const [updateProfile, { isLoading: updatingPreset }] = useUpdateProfileMutation();

    const busy = uploading || updatingPreset;

    const resetFileSelection = () => {
        setPreview(null);
        setPendingFile(null);
        setPendingPreset(null);
        if (fileInputRef.current) fileInputRef.current.value = "";
    };

    const handleOpenChange = (next: boolean) => {
        if (!next) resetFileSelection();
        onOpenChange(next);
    };

    const onFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        if (!["image/jpeg", "image/jpg", "image/png"].includes(file.type)) {
            toast.error("Use a PNG or JPEG image.");
            return;
        }
        setPendingFile(file);
        const url = URL.createObjectURL(file);
        setPreview((prev) => {
            if (prev?.startsWith("blob:")) URL.revokeObjectURL(prev);
            return url;
        });
    };

    const handleUploadSubmit = async () => {
        if (!pendingFile) {
            toast.error("Choose an image first.");
            return;
        }
        try {
            await uploadAvatar(pendingFile).unwrap();
            toast.success("Profile picture updated");
            resetFileSelection();
            handleOpenChange(false);
        } catch (err: unknown) {
            const msg = err && typeof err === "object" && "data" in err
                ? String((err as { data?: { message?: string } }).data?.message ?? "Upload failed")
                : "Upload failed";
            toast.error(msg);
        }
    };

    const handlePresetSubmit = async () => {
        if (!pendingPreset) return;
        try {
            await updateProfile({ platformAvatarId: pendingPreset }).unwrap();
            toast.success("Avatar updated");
            resetFileSelection();
            handleOpenChange(false);
        } catch (err: unknown) {
            const msg = err && typeof err === "object" && "data" in err
                ? String((err as { data?: { message?: string } }).data?.message ?? "Could not update avatar")
                : "Could not update avatar";
            toast.error(msg);
        }
    };

    const handleRemove = async () => {
        try {
            await updateProfile({ avatarUrl: null }).unwrap();
            toast.success("Avatar removed");
            handleOpenChange(false);
        } catch {
            toast.error("Could not remove avatar");
        }
    };

    const byCategory = presets.reduce<Record<string, typeof presets>>((acc, p) => {
        const c = p.category || "Other";
        if (!acc[c]) acc[c] = [];
        acc[c].push(p);
        return acc;
    }, {});

    return (
        <Dialog open={open} onOpenChange={handleOpenChange}>
            <DialogContent className="sm:max-w-xl max-h-[min(92vh,700px)] flex flex-col gap-0 p-0 overflow-hidden rounded-2xl border border-border/50 bg-card/95 backdrop-blur-sm shadow-2xl">
                <div className="pointer-events-none absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-primary/0 via-primary/60 to-primary/0" aria-hidden />

                <DialogHeader className="relative shrink-0 space-y-2 px-6 pb-4 pt-7 pr-14 text-left sm:text-left">
                    <DialogTitle className="font-heading text-2xl font-black tracking-tight text-foreground">
                        Profile picture
                    </DialogTitle>
                    <DialogDescription className="text-sm font-medium leading-relaxed text-muted-foreground">
                        This image appears on your public profile and across the platform. Upload a photo or pick a
                        preset.
                    </DialogDescription>
                </DialogHeader>

                <Tabs defaultValue="upload" className="flex min-h-0 flex-1 flex-col">
                    <div className="shrink-0 px-6">
                        <TabsList className="grid h-12 w-full grid-cols-2 gap-1 rounded-xl border border-border/50 bg-muted/30 p-1">
                            <TabsTrigger
                                value="upload"
                                className="gap-2 rounded-lg font-bold text-xs uppercase tracking-wider data-[state=active]:border data-[state=active]:border-border/40 data-[state=active]:bg-background data-[state=active]:shadow-sm"
                            >
                                <Upload className="size-4 shrink-0" />
                                Upload
                            </TabsTrigger>
                            <TabsTrigger
                                value="presets"
                                className="gap-2 rounded-lg font-bold text-xs uppercase tracking-wider data-[state=active]:border data-[state=active]:border-border/40 data-[state=active]:bg-background data-[state=active]:shadow-sm"
                            >
                                <Sparkles className="size-4 shrink-0" />
                                Presets
                            </TabsTrigger>
                        </TabsList>
                    </div>

                    {/*
                      Do not put unconditional `flex` on TabsContent: it overrides Radix's [hidden] on
                      inactive panels, so both tabs render and the presets empty state shows under Upload.
                    */}
                    <TabsContent
                        value="upload"
                        className="mt-0 outline-none data-[state=inactive]:hidden data-[state=active]:flex data-[state=active]:min-h-0 data-[state=active]:flex-1 data-[state=active]:flex-col"
                    >
                        <div className="flex min-h-0 flex-1 flex-col px-6 pb-4 pt-5">
                            <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                                Upload from device
                            </p>
                            <div className="mt-3 rounded-2xl border border-border/50 bg-card/50 p-6 shadow-sm md:p-8">
                                <input
                                    ref={fileInputRef}
                                    type="file"
                                    accept="image/png,image/jpeg,image/jpg"
                                    className="hidden"
                                    onChange={onFileChange}
                                />
                                <button
                                    type="button"
                                    onClick={() => fileInputRef.current?.click()}
                                    className={cn(
                                        "relative mx-auto flex size-36 cursor-pointer items-center justify-center overflow-hidden rounded-full",
                                        "border-4 border-background bg-muted/40 shadow-xl ring-2 ring-border/50 transition-all",
                                        "hover:ring-primary/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary",
                                    )}
                                >
                                    {preview ? (
                                        // eslint-disable-next-line @next/next/no-img-element
                                        <img
                                            src={preview}
                                            alt=""
                                            className="size-full object-cover"
                                        />
                                    ) : (
                                        <span className="flex flex-col items-center gap-2 px-4 text-center">
                                            <ImagePlus className="size-8 text-muted-foreground/80" />
                                            <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                                                Choose image
                                            </span>
                                        </span>
                                    )}
                                </button>
                                <p className="mt-5 text-center text-xs font-medium text-muted-foreground">
                                    PNG or JPEG. We crop to a square automatically.
                                </p>
                            </div>
                        </div>
                        <div className="mt-auto flex shrink-0 flex-col gap-3 border-t border-border/40 bg-muted/10 px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
                            <Button
                                type="button"
                                variant="outline"
                                className="rounded-xl border-destructive/25 font-bold text-destructive hover:bg-destructive/10"
                                onClick={handleRemove}
                                disabled={busy}
                            >
                                <Trash2 className="mr-2 size-4" />
                                Remove picture
                            </Button>
                            <Button
                                type="button"
                                className="rounded-xl font-black uppercase tracking-wider"
                                onClick={handleUploadSubmit}
                                disabled={busy || !pendingFile}
                            >
                                {uploading ? (
                                    <Loader2 className="size-4 animate-spin" />
                                ) : (
                                    "Save upload"
                                )}
                            </Button>
                        </div>
                    </TabsContent>

                    <TabsContent
                        value="presets"
                        className="mt-0 outline-none data-[state=inactive]:hidden data-[state=active]:flex data-[state=active]:min-h-0 data-[state=active]:flex-1 data-[state=active]:flex-col"
                    >
                        <div className="flex min-h-0 flex-1 flex-col px-6 pb-4 pt-5">
                            <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                                Platform avatars
                            </p>
                            {presetsLoading ? (
                                <div className="flex min-h-[280px] flex-1 items-center justify-center rounded-2xl border border-border/50 bg-card/40">
                                    <Loader2 className="size-9 animate-spin text-muted-foreground" />
                                </div>
                            ) : presets.length === 0 ? (
                                <div className="flex min-h-[200px] flex-1 items-center justify-center rounded-2xl border border-dashed border-border/60 bg-muted/20 px-6 text-center text-sm font-medium text-muted-foreground">
                                    No presets available right now.
                                </div>
                            ) : (
                                <ScrollArea className="mt-3 h-[min(42vh,380px)] rounded-2xl border border-border/50 bg-card/40 pr-3">
                                    <div className="space-y-8 p-4">
                                        {Object.entries(byCategory).map(([category, items]) => (
                                            <div key={category}>
                                                <p className="mb-3 text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                                                    {category}
                                                </p>
                                                <div className="grid grid-cols-4 gap-2 sm:grid-cols-5">
                                                    {items.map((p) => (
                                                        <button
                                                            key={p.id}
                                                            type="button"
                                                            title={p.label}
                                                            disabled={busy}
                                                            onClick={() => setPendingPreset(p.id)}
                                                            className={cn(
                                                                "group aspect-square overflow-hidden rounded-xl border-2 bg-background/80 shadow-sm transition-all",
                                                                pendingPreset === p.id 
                                                                    ? "border-primary ring-2 ring-primary/50 ring-offset-2 ring-offset-background" 
                                                                    : "border-border/40 hover:border-primary/50 hover:shadow-md",
                                                                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary",
                                                                "active:scale-[0.97] disabled:opacity-50",
                                                            )}
                                                        >
                                                            {/* eslint-disable-next-line @next/next/no-img-element */}
                                                            <img
                                                                src={p.url}
                                                                alt={p.label}
                                                                className="size-full object-cover transition-transform group-hover:scale-105"
                                                            />
                                                        </button>
                                                    ))}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </ScrollArea>
                            )}
                            <p className="mt-3 text-center text-[11px] font-medium text-muted-foreground">
                                Select an avatar and click save.
                            </p>
                        </div>
                        <div className="mt-auto flex shrink-0 flex-col gap-3 border-t border-border/40 bg-muted/10 px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
                            <Button
                                type="button"
                                variant="outline"
                                className="rounded-xl border-destructive/25 font-bold text-destructive hover:bg-destructive/10"
                                onClick={handleRemove}
                                disabled={busy}
                            >
                                <Trash2 className="mr-2 size-4" />
                                Remove picture
                            </Button>
                            <Button
                                type="button"
                                className="rounded-xl font-black uppercase tracking-wider"
                                onClick={handlePresetSubmit}
                                disabled={busy || !pendingPreset}
                            >
                                {updatingPreset ? (
                                    <Loader2 className="size-4 animate-spin" />
                                ) : (
                                    "Save avatar"
                                )}
                            </Button>
                        </div>
                    </TabsContent>
                </Tabs>
            </DialogContent>
        </Dialog>
    );
}

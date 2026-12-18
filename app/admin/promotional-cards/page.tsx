"use client";

import { Suspense, useCallback, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Ban, Info, Loader2, Pencil, Plus, RefreshCw, RotateCcw, Save, Search, Store, Ticket, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { RouteGuard } from "@/components/auth/RouteGuard";
import { DashboardHeader } from "@/components/dashboard/DashboardHeader";
import { DashboardSidebar } from "@/components/dashboard/DashboardSidebar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import {
  type AdminPromotionalCardCatalogItem,
  type AdminPromotionalCardCatalogPayload,
  type AdminPromotionalCardInstanceDto,
  type AdminMarketplaceRateRowDto,
  type AdminPromotionalMarketplaceListingDto,
  type AdminPromotionalCardStoreOrderDto,
  type UpdateAdminPromotionalCardCatalogPayload,
  useCancelAdminPromotionalMarketplaceListingMutation,
  useCreateAdminPromotionalCardCatalogMutation,
  useDeleteAdminPromotionalCardCatalogMutation,
  useGetAdminMarketplaceRatesQuery,
  useGetAdminPromotionalCardCatalogQuery,
  useGetAdminPromotionalCardInstancesQuery,
  useGetAdminPromotionalMarketplaceQuery,
  useGetAdminPromotionalCardStoreOrdersQuery,
  useReverifyAdminPromotionalCardStoreOrderMutation,
  useUpdateAdminMarketplaceRateMutation,
  useUpdateAdminPromotionalCardCatalogMutation,
  useVoidAdminPromotionalCardInstanceMutation,
} from "@/lib/redux/features/promotional-cards/promotionalCardsApiSlice";
import { useGetMeQuery } from "@/lib/redux/features/users/usersApiSlice";

const SKILL_TIERS = ["BEGINNER", "INTERMEDIATE", "ADVANCED", "ELITE"] as const;
const TIER_TYPES = ["ACADEMY", "REGIONAL", "CONFERENCE", "PREMIER", "LEAGUE"] as const;
const PAGE_SIZE = 10;

type FormState = {
  skillTier: AdminPromotionalCardCatalogPayload["skillTier"];
  tierType: AdminPromotionalCardCatalogPayload["tierType"];
  label: string;
  isActive: boolean;
  priceCoins: string;
  currency: string;
  skuActive: boolean;
};

type TierFilter = "ALL" | "BEGINNER" | "INTERMEDIATE" | "ADVANCED" | "ELITE";
type CatalogFilter = "ALL" | "ACTIVE" | "INACTIVE";
type InstanceFilter = "ALL" | "OWNED" | "LISTED" | "CONSUMED" | "RESERVED" | "VOIDED";
type ListingFilter = "ALL" | "ACTIVE" | "SOLD" | "CANCELLED";
type OrderFilter = "ALL" | "PENDING" | "SUCCEEDED" | "FAILED";
type AdminTab = "catalog" | "instances" | "marketplace" | "orders" | "rates";

const RATE_SKILL_ORDER = ["BEGINNER", "INTERMEDIATE", "ADVANCED", "ELITE"] as const;
const RATE_TIER_ORDER = ["ACADEMY", "REGIONAL", "CONFERENCE", "PREMIER", "LEAGUE"] as const;

const defaultForm = (): FormState => ({
  skillTier: "BEGINNER",
  tierType: "ACADEMY",
  label: "",
  isActive: true,
  priceCoins: "0",
  currency: "usd",
  skuActive: true,
});

const pretty = (value: string) => value.toLowerCase().replace(/(^|_)([a-z])/g, (_, p: string, c: string) => `${p === "_" ? " " : ""}${c.toUpperCase()}`);
const money = (cents?: number | null, currency?: string | null) => cents == null ? "-" : new Intl.NumberFormat("en-US", { style: "currency", currency: (currency ?? "USD").toUpperCase() }).format(cents / 100);
const nameOf = (user?: { profile?: { displayName?: string | null } | null; email?: string | null } | null) => user?.profile?.displayName || user?.email || "Unknown user";
const err = (error: unknown, fallback: string) => error && typeof error === "object" && "data" in error && error.data && typeof error.data === "object" && "message" in error.data && typeof error.data.message === "string" ? error.data.message : fallback;

type RowDraft = {
  catalogId: string;
  skillTier: string;
  tierType: string;
  label: string;
  referenceDollars: string;
  marginPercent: string;
  maxWindowHours: string;
};

function paginate<T>(items: T[], page: number) {
  const totalPages = Math.max(1, Math.ceil(items.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const start = (safePage - 1) * PAGE_SIZE;
  return {
    totalPages,
    page: safePage,
    items: items.slice(start, start + PAGE_SIZE),
  };
}

function rowToDraft(row: AdminMarketplaceRateRowDto): RowDraft {
  const refCents = row.rate?.referencePriceCoins ?? 5000;
  const marginBps = row.rate?.listingMarginBps ?? 1000;
  const maxH = row.rate?.maxListingWindowHours;
  return {
    catalogId: row.catalogId,
    skillTier: row.skillTier,
    tierType: row.tierType,
    label: row.label ?? `${row.skillTier} · ${row.tierType}`,
    referenceDollars: (refCents / 100).toFixed(2),
    marginPercent: (marginBps / 100).toFixed(1),
    maxWindowHours: maxH == null ? "" : String(maxH),
  };
}

function sortDrafts(a: RowDraft, b: RowDraft): number {
  const si = RATE_SKILL_ORDER.indexOf(a.skillTier as (typeof RATE_SKILL_ORDER)[number]);
  const sj = RATE_SKILL_ORDER.indexOf(b.skillTier as (typeof RATE_SKILL_ORDER)[number]);
  if (si !== sj) return (si === -1 ? 999 : si) - (sj === -1 ? 999 : sj);
  const ti = RATE_TIER_ORDER.indexOf(a.tierType as (typeof RATE_TIER_ORDER)[number]);
  const tj = RATE_TIER_ORDER.indexOf(b.tierType as (typeof RATE_TIER_ORDER)[number]);
  return (ti === -1 ? 999 : ti) - (tj === -1 ? 999 : tj);
}

function parseDraftToPayload(draft: RowDraft) {
  const referencePriceCoins = Math.round(parseFloat(draft.referenceDollars) * 100);
  const marginPct = parseFloat(draft.marginPercent);
  const listingMarginBps = Math.round(marginPct * 100);
  const maxListingWindowHours = draft.maxWindowHours.trim() === "" ? null : parseInt(draft.maxWindowHours, 10);
  return { referencePriceCoins, listingMarginBps, maxListingWindowHours, marginPct };
}

function validateDraft(draft: RowDraft): string | null {
  const { referencePriceCoins, marginPct, maxListingWindowHours } = parseDraftToPayload(draft);
  if (!Number.isFinite(referencePriceCoins) || referencePriceCoins < 1) {
    return "Reference price must be a positive dollar amount";
  }
  if (!Number.isFinite(marginPct) || marginPct < 0 || marginPct > 100) {
    return "Margin must be between 0 and 100%";
  }
  if (maxListingWindowHours != null && (!Number.isInteger(maxListingWindowHours) || maxListingWindowHours < 1)) {
    return "Max listing window must be a positive integer (hours), or empty for no cap";
  }
  return null;
}

function listPriceRangeLabel(referenceDollars: string, marginPercent: string): string {
  const ref = parseFloat(referenceDollars);
  const m = parseFloat(marginPercent);
  if (!Number.isFinite(ref) || ref <= 0 || !Number.isFinite(m) || m < 0) {
    return "—";
  }
  const min = ref * (1 - m / 100);
  const max = ref * (1 + m / 100);
  return `$${min.toFixed(2)} – $${max.toFixed(2)}`;
}

function draftsEqual(a: RowDraft, b: RowDraft): boolean {
  return a.referenceDollars === b.referenceDollars && a.marginPercent === b.marginPercent && a.maxWindowHours === b.maxWindowHours;
}

function AdminPromotionalCardsPageContent() {
  const searchParams = useSearchParams();
  const requestedTab = searchParams.get("tab");
  const [isLeftCollapsed, setIsLeftCollapsed] = useState(false);
  const [activeTab, setActiveTab] = useState<AdminTab>("rates");
  const [search, setSearch] = useState("");
  const [tierFilter, setTierFilter] = useState<TierFilter>("ALL");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState<AdminPromotionalCardCatalogItem | null>(null);
  const [editing, setEditing] = useState<AdminPromotionalCardCatalogItem | null>(null);
  const [voidConfirm, setVoidConfirm] = useState<AdminPromotionalCardInstanceDto | null>(null);
  const [listingCancelConfirm, setListingCancelConfirm] = useState<AdminPromotionalMarketplaceListingDto | null>(null);
  const [form, setForm] = useState<FormState>(defaultForm);
  const [catalogFilter, setCatalogFilter] = useState<CatalogFilter>("ALL");
  const [instanceFilter, setInstanceFilter] = useState<InstanceFilter>("ALL");
  const [listingFilter, setListingFilter] = useState<ListingFilter>("ALL");
  const [orderFilter, setOrderFilter] = useState<OrderFilter>("ALL");
  const [catalogPage, setCatalogPage] = useState(1);
  const [instancePage, setInstancePage] = useState(1);
  const [listingPage, setListingPage] = useState(1);
  const [orderPage, setOrderPage] = useState(1);
  const [drafts, setDrafts] = useState<RowDraft[]>([]);
  const [baseline, setBaseline] = useState<Record<string, RowDraft>>({});
  const [savingId, setSavingId] = useState<string | null>(null);

  const { data: user, isLoading: isUserLoading } = useGetMeQuery();
  const canViewPromoCards = user?.permissions?.includes("VIEW_PROMOTIONAL_CARDS") ?? false;
  const canViewFinancials = user?.permissions?.includes("VIEW_FINANCIALS") ?? false;
  const { data: catalog = [], isLoading: isCatalogLoading } = useGetAdminPromotionalCardCatalogQuery(undefined, { skip: !canViewPromoCards });
  const { data: instances = [], isLoading: isInstancesLoading } = useGetAdminPromotionalCardInstancesQuery(undefined, { skip: !canViewPromoCards });
  const { data: listings = [], isLoading: isListingsLoading } = useGetAdminPromotionalMarketplaceQuery(undefined, { skip: !canViewPromoCards });
  const { data: storeOrders = [], isLoading: isStoreOrdersLoading } = useGetAdminPromotionalCardStoreOrdersQuery(undefined, { skip: !canViewPromoCards });
  const { data: rawRateRows, isLoading: isRatesLoading, isFetching: isRatesFetching, refetch: refetchRates } = useGetAdminMarketplaceRatesQuery(undefined, { skip: !canViewFinancials });
  const [createCatalog, { isLoading: isCreating }] = useCreateAdminPromotionalCardCatalogMutation();
  const [updateCatalog, { isLoading: isUpdating }] = useUpdateAdminPromotionalCardCatalogMutation();
  const [deleteCatalog, { isLoading: isDeleting }] = useDeleteAdminPromotionalCardCatalogMutation();
  const [voidCard, { isLoading: isVoiding }] = useVoidAdminPromotionalCardInstanceMutation();
  const [cancelListing, { isLoading: isCancelling }] = useCancelAdminPromotionalMarketplaceListingMutation();
  const [reverifyStoreOrder, { isLoading: isReverifyingOrder }] = useReverifyAdminPromotionalCardStoreOrderMutation();
  const [updateRate, { isLoading: isSavingAny }] = useUpdateAdminMarketplaceRateMutation();

  const canManage = user?.permissions?.includes("MANAGE_PROMOTIONAL_CARDS") ?? false;
  const q = search.trim().toLowerCase();
  const rateRows = useMemo(() => rawRateRows ?? [], [rawRateRows]);

  useEffect(() => {
    if (requestedTab === "rates" && canViewFinancials && activeTab !== "rates") {
      setActiveTab("rates");
      return;
    }
    if (!canViewFinancials && activeTab === "rates" && canViewPromoCards) {
      setActiveTab("instances");
      return;
    }
    if (!canViewPromoCards && canViewFinancials && activeTab !== "rates") {
      setActiveTab("rates");
    }
  }, [activeTab, canViewPromoCards, canViewFinancials, requestedTab]);

  useEffect(() => {
    if (!canViewFinancials) {
      return;
    }
    const nextDrafts = rateRows.map(rowToDraft);
    setDrafts(nextDrafts);
    setBaseline(Object.fromEntries(nextDrafts.map((draft) => [draft.catalogId, { ...draft }])));
  }, [canViewFinancials, rateRows]);

  const filteredCatalog = useMemo(() => {
    let searched = !q ? catalog : catalog.filter((item) => [item.skillTier, item.tierType, item.label ?? "", item.storeSku?.currency ?? ""].some((v) => v.toLowerCase().includes(q)));
    if (tierFilter !== "ALL") {
      searched = searched.filter((item) => item.skillTier === tierFilter);
    }
    if (catalogFilter === "ACTIVE") {
      return searched.filter((item) => item.isActive);
    }
    if (catalogFilter === "INACTIVE") {
      return searched.filter((item) => !item.isActive);
    }
    return searched;
  }, [catalog, q, catalogFilter, tierFilter]);
  const filteredInstances = useMemo(() => {
    let searched = !q ? instances : instances.filter((item) => [item.skillTier, item.tierType, item.verificationCode, item.status, item.provenance, item.catalog?.label ?? "", nameOf(item.user), item.sourceLeagueSeason?.league.name ?? ""].some((v) => v.toLowerCase().includes(q)));
    if (tierFilter !== "ALL") {
      searched = searched.filter((item) => item.skillTier === tierFilter);
    }
    if (instanceFilter === "ALL") {
      return searched;
    }
    return searched.filter((item) => item.status === instanceFilter);
  }, [instances, q, instanceFilter, tierFilter]);
  const filteredListings = useMemo(() => {
    let searched = !q ? listings : listings.filter((item) => [item.status, item.cardInstance.skillTier, item.cardInstance.tierType, item.cardInstance.verificationCode, item.cardInstance.catalog?.label ?? "", nameOf(item.seller), nameOf(item.buyer)].some((v) => v.toLowerCase().includes(q)));
    if (tierFilter !== "ALL") {
      searched = searched.filter((item) => item.cardInstance.skillTier === tierFilter);
    }
    if (listingFilter === "ALL") {
      return searched;
    }
    return searched.filter((item) => item.status === listingFilter);
  }, [listings, q, listingFilter, tierFilter]);
  const filteredStoreOrders = useMemo(() => {
    let searched = !q ? storeOrders : storeOrders.filter((item) => [item.status, item.stripePaymentIntentId ?? "", item.sku.catalog.skillTier, item.sku.catalog.tierType, item.sku.catalog.label ?? "", nameOf(item.user), item.currency].some((v) => v.toLowerCase().includes(q)));
    if (tierFilter !== "ALL") {
      searched = searched.filter((item) => item.sku.catalog.skillTier === tierFilter);
    }
    if (orderFilter === "ALL") {
      return searched;
    }
    return searched.filter((item) => item.status === orderFilter);
  }, [storeOrders, q, orderFilter, tierFilter]);
  const paginatedCatalog = paginate(filteredCatalog, catalogPage);
  const paginatedInstances = paginate(filteredInstances, instancePage);
  const paginatedListings = paginate(filteredListings, listingPage);
  const paginatedOrders = paginate(filteredStoreOrders, orderPage);
  const sortedDrafts = useMemo(() => [...drafts].sort(sortDrafts), [drafts]);
  const dirtyIds = useMemo(() => {
    const ids = new Set<string>();
    for (const draft of drafts) {
      const currentBaseline = baseline[draft.catalogId];
      if (!currentBaseline || !draftsEqual(draft, currentBaseline)) {
        ids.add(draft.catalogId);
      }
    }
    return ids;
  }, [drafts, baseline]);
  const hasDirtyRates = dirtyIds.size > 0;

  const resetForm = () => {
    setEditing(null);
    setForm(defaultForm());
    setIsModalOpen(false);
  };

  const handleCreateClick = () => {
    setEditing(null);
    setForm(defaultForm());
    setIsModalOpen(true);
  };

  const startEdit = (item: AdminPromotionalCardCatalogItem) => {
    setEditing(item);
    setForm({
      skillTier: item.skillTier as FormState["skillTier"],
      tierType: item.tierType as FormState["tierType"],
      label: item.label ?? "",
      isActive: item.isActive,
      priceCoins: String(item.storeSku?.priceCoins ?? 0),
      currency: item.storeSku?.currency ?? "usd",
      skuActive: item.storeSku?.isActive ?? true,
    });
    setIsModalOpen(true);
  };

  const applyCatalogFilter = (value: CatalogFilter) => {
    setCatalogFilter(value);
    setCatalogPage(1);
  };

  const applyInstanceFilter = (value: InstanceFilter) => {
    setInstanceFilter(value);
    setInstancePage(1);
  };

  const applyListingFilter = (value: ListingFilter) => {
    setListingFilter(value);
    setListingPage(1);
  };

  const applyOrderFilter = (value: OrderFilter) => {
    setOrderFilter(value);
    setOrderPage(1);
  };

  const saveCatalog = async () => {
    const priceCoins = Number(form.priceCoins);
    if (!Number.isFinite(priceCoins) || priceCoins < 0) {
      toast.error("Price must be zero or greater");
      return;
    }

    try {
      if (editing) {
        const body: UpdateAdminPromotionalCardCatalogPayload = {
          label: form.label.trim() || null,
          isActive: form.isActive,
          priceCoins,
          currency: form.currency.trim() || "usd",
          skuActive: form.skuActive,
        };
        await updateCatalog({ id: editing.id, body }).unwrap();
        toast.success("Catalog entry updated");
      } else {
        const body: AdminPromotionalCardCatalogPayload = {
          skillTier: form.skillTier,
          tierType: form.tierType,
          label: form.label.trim() || null,
          isActive: form.isActive,
          priceCoins,
          currency: form.currency.trim() || "usd",
          skuActive: form.skuActive,
        };
        await createCatalog(body).unwrap();
        toast.success("Catalog entry created");
      }
      resetForm();
    } catch (error) {
      toast.error(err(error, editing ? "Failed to update catalog entry" : "Failed to create catalog entry"));
    }
  };

  const removeCatalog = async () => {
    if (!deleteConfirm) {
      return;
    }
    try {
      await deleteCatalog(deleteConfirm.id).unwrap();
      toast.success("Catalog entry deleted");
      setDeleteConfirm(null);
    } catch (error) {
      toast.error(err(error, "Failed to delete catalog entry"));
    }
  };

  const handleVoidCard = async () => {
    if (!voidConfirm) {
      return;
    }
    try {
      await voidCard(voidConfirm.id).unwrap();
      toast.success("Promotional card voided");
      setVoidConfirm(null);
    } catch (error) {
      toast.error(err(error, "Failed to void promotional card"));
    }
  };

  const handleCancelListing = async () => {
    if (!listingCancelConfirm) {
      return;
    }
    try {
      await cancelListing(listingCancelConfirm.id).unwrap();
      toast.success("Marketplace listing cancelled");
      setListingCancelConfirm(null);
    } catch (error) {
      toast.error(err(error, "Failed to cancel marketplace listing"));
    }
  };

  const handleReverifyStoreOrder = async (item: AdminPromotionalCardStoreOrderDto) => {
    try {
      const result = await reverifyStoreOrder(item.id).unwrap();
      toast.success(result.updated ? "Store order verified and fulfilled" : "Store order was already fulfilled");
    } catch (error) {
      toast.error(err(error, "Failed to reverify store order"));
    }
  };

  const updateDraft = useCallback((catalogId: string, field: keyof RowDraft, value: string) => {
    setDrafts((current) => current.map((row) => (row.catalogId === catalogId ? { ...row, [field]: value } : row)));
  }, []);

  const resetRateRow = useCallback((catalogId: string) => {
    const currentBaseline = baseline[catalogId];
    if (!currentBaseline) return;
    setDrafts((current) => current.map((row) => (row.catalogId === catalogId ? { ...currentBaseline } : row)));
    toast.message("Row reverted");
  }, [baseline]);

  const saveRateRow = useCallback(async (catalogId: string) => {
    const draft = drafts.find((row) => row.catalogId === catalogId);
    if (!draft) return;
    const validationError = validateDraft(draft);
    if (validationError) {
      toast.error(validationError);
      return;
    }
    const { referencePriceCoins, listingMarginBps, maxListingWindowHours } = parseDraftToPayload(draft);
    setSavingId(catalogId);
    try {
      await updateRate({ catalogId, referencePriceCoins, listingMarginBps, maxListingWindowHours }).unwrap();
      setBaseline((current) => ({ ...current, [catalogId]: { ...draft } }));
      toast.success("Saved");
    } catch (error) {
      toast.error(err(error, "Failed to save"));
    } finally {
      setSavingId(null);
    }
  }, [drafts, updateRate]);

  const saveAllDirtyRates = async () => {
    const pending = drafts.filter((draft) => dirtyIds.has(draft.catalogId));
    if (pending.length === 0) return;
    for (const draft of pending) {
      const validationError = validateDraft(draft);
      if (validationError) {
        toast.error(`${draft.label}: ${validationError}`);
        return;
      }
    }
    let saved = 0;
    for (const draft of pending) {
      const { referencePriceCoins, listingMarginBps, maxListingWindowHours } = parseDraftToPayload(draft);
      try {
        await updateRate({
          catalogId: draft.catalogId,
          referencePriceCoins,
          listingMarginBps,
          maxListingWindowHours,
        }).unwrap();
        setBaseline((current) => ({ ...current, [draft.catalogId]: { ...draft } }));
        saved += 1;
      } catch (error) {
        toast.error(err(error, `Failed to save: ${draft.label}`));
        return;
      }
    }
    toast.success(`Saved ${saved} row(s)`);
  };

  return (
    <RouteGuard requireAuth requireAdmin requiredPermissions={["VIEW_PROMOTIONAL_CARDS", "VIEW_FINANCIALS"]}>
      <div className="flex h-screen overflow-hidden bg-muted/10">
        <DashboardSidebar isCollapsed={isLeftCollapsed} setIsCollapsed={setIsLeftCollapsed} isNewUser={false} activePath="/admin/promotional-cards" />
        <main className="flex-1 overflow-y-auto overflow-x-hidden flex flex-col">
          <DashboardHeader user={user} isUserLoading={isUserLoading} isNewUser={false} />
          <div className="p-6 lg:p-10 flex-1 space-y-8 max-w-[1600px] mx-auto w-full">
            <div>
              <h1 className="text-3xl font-black tracking-tight font-heading flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-primary/10 border border-primary/20 text-primary"><Ticket className="size-6" /></div>
                Promotional Cards
              </h1>
              <p className="text-muted-foreground mt-2 text-sm font-medium">Manage catalog rows, issued inventory, and marketplace activity in one place.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
              <Card className="bg-card/50 backdrop-blur-sm border-border/50 shadow-sm"><CardHeader className="pb-2"><CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Catalog Rows</CardTitle></CardHeader><CardContent><div className="text-3xl font-black font-heading">{catalog.length}</div><CardDescription className="mt-1">{catalog.filter((i) => i.isActive).length} active</CardDescription></CardContent></Card>
              <Card className="bg-card/50 backdrop-blur-sm border-border/50 shadow-sm"><CardHeader className="pb-2"><CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Issued Cards</CardTitle></CardHeader><CardContent><div className="text-3xl font-black font-heading text-primary">{instances.length}</div><CardDescription className="mt-1">Earned and purchased cards</CardDescription></CardContent></Card>
              <Card className="bg-card/50 backdrop-blur-sm border-border/50 shadow-sm"><CardHeader className="pb-2"><CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Active Listings</CardTitle></CardHeader><CardContent><div className="text-3xl font-black font-heading text-emerald-500">{listings.filter((i) => i.status === "ACTIVE").length}</div><CardDescription className="mt-1">Marketplace offers</CardDescription></CardContent></Card>
              <Card className="bg-card/50 backdrop-blur-sm border-border/50 shadow-sm"><CardHeader className="pb-2"><CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Store Orders</CardTitle></CardHeader><CardContent><div className="text-3xl font-black font-heading text-amber-500">{storeOrders.length}</div><CardDescription className="mt-1">{storeOrders.filter((i) => i.status === "SUCCEEDED").length} succeeded</CardDescription></CardContent></Card>
            </div>

            <Card className="border-border/50 bg-card/50 backdrop-blur-sm shadow-sm overflow-hidden">
              <div className="p-4 border-b border-border/50 flex flex-col sm:flex-row gap-4 items-center justify-between bg-muted/20">
                <div className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto">
                  <div className="relative w-full sm:w-96"><Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" /><Input className="pl-9 bg-background border-border/50 focus-visible:ring-primary/20" placeholder="Search labels, users, codes, or listings..." value={search} onChange={(e) => setSearch(e.target.value)} /></div>
                  <Select value={tierFilter} onValueChange={(value) => setTierFilter(value as TierFilter)}>
                    <SelectTrigger className="w-full sm:w-48 bg-background border-border/50">
                      <SelectValue placeholder="All Tiers" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="ALL">All Tiers</SelectItem>
                      {SKILL_TIERS.map((tier) => (
                        <SelectItem key={tier} value={tier}>{pretty(tier)}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="text-xs text-muted-foreground font-medium">Shared filters across all sections</div>
              </div>
            </Card>

            <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as AdminTab)} className="w-full">
              <TabsList className="w-full justify-start border-b border-border/50 rounded-none h-auto p-0 bg-transparent mb-6">
                {canViewFinancials && <TabsTrigger value="rates" className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent px-6 py-3 font-semibold">Marketplace Rates</TabsTrigger>}
                {canViewPromoCards && <TabsTrigger value="instances" className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent px-6 py-3 font-semibold">Issued Cards</TabsTrigger>}
                {canViewPromoCards && <TabsTrigger value="marketplace" className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent px-6 py-3 font-semibold">Marketplace</TabsTrigger>}
                {canViewPromoCards && <TabsTrigger value="orders" className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent px-6 py-3 font-semibold">Store Orders</TabsTrigger>}
                {canViewPromoCards && <TabsTrigger value="catalog" className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent px-6 py-3 font-semibold">Catalog</TabsTrigger>}
              </TabsList>

              {canViewPromoCards && <TabsContent value="catalog" className="space-y-6 m-0">
                <div className="flex justify-between items-center">
                  <div>
                    <h2 className="text-lg font-semibold tracking-tight">Catalog Management</h2>
                    <p className="text-sm text-muted-foreground">Manage the core promotional-card catalog and primary store SKUs.</p>
                  </div>
                  <Button onClick={handleCreateClick} disabled={!canManage}><Plus className="mr-2 h-4 w-4" /> Create Entry</Button>
                </div>

                <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
                  <DialogContent className="sm:max-w-[600px]">
                    <DialogHeader>
                      <DialogTitle>{editing ? "Edit Catalog Entry" : "Create Catalog Entry"}</DialogTitle>
                      <DialogDescription>Use this form to manage the core promotional-card catalog and primary store SKU.</DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="space-y-2"><Label>Skill Tier</Label><Select disabled={!!editing} value={form.skillTier} onValueChange={(value) => setForm((current) => ({ ...current, skillTier: value as FormState["skillTier"] }))}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent>{SKILL_TIERS.map((value) => <SelectItem key={value} value={value}>{pretty(value)}</SelectItem>)}</SelectContent></Select></div>
                        <div className="space-y-2"><Label>Division</Label><Select disabled={!!editing} value={form.tierType} onValueChange={(value) => setForm((current) => ({ ...current, tierType: value as FormState["tierType"] }))}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent>{TIER_TYPES.map((value) => <SelectItem key={value} value={value}>{pretty(value)}</SelectItem>)}</SelectContent></Select></div>
                      </div>
                      <div className="space-y-2"><Label>Label</Label><Input value={form.label} onChange={(e) => setForm((current) => ({ ...current, label: e.target.value }))} placeholder="Intermediate · Academy" /></div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="space-y-2"><Label>Price (cents)</Label><Input type="number" min="0" value={form.priceCoins} onChange={(e) => setForm((current) => ({ ...current, priceCoins: e.target.value }))} /></div>
                        <div className="space-y-2"><Label>Currency</Label><Input value={form.currency} onChange={(e) => setForm((current) => ({ ...current, currency: e.target.value }))} placeholder="usd" /></div>
                      </div>
                      <div className="flex flex-wrap gap-6 rounded-xl border border-border/60 bg-muted/20 p-4">
                        <label className="flex items-center gap-3 text-sm font-medium"><Checkbox checked={form.isActive} onCheckedChange={(checked) => setForm((current) => ({ ...current, isActive: checked === true }))} />Catalog active</label>
                        <label className="flex items-center gap-3 text-sm font-medium"><Checkbox checked={form.skuActive} onCheckedChange={(checked) => setForm((current) => ({ ...current, skuActive: checked === true }))} />SKU active</label>
                      </div>
                    </div>
                    <DialogFooter>
                      <Button variant="outline" onClick={resetForm}>Cancel</Button>
                      <Button onClick={saveCatalog} disabled={!canManage || isCreating || isUpdating}>{editing ? (isUpdating ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Pencil className="mr-2 h-4 w-4" />) : (isCreating ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Plus className="mr-2 h-4 w-4" />)}{editing ? "Save Changes" : "Create Entry"}</Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>

                <Card className="border-border/50 bg-card/50 backdrop-blur-sm shadow-sm overflow-hidden">
                  <div className="flex flex-wrap items-center gap-2 border-b border-border/50 bg-muted/5 px-6 py-4">
                    <Button variant={catalogFilter === "ALL" ? "default" : "outline"} size="sm" onClick={() => applyCatalogFilter("ALL")}>All</Button>
                    <Button variant={catalogFilter === "ACTIVE" ? "default" : "outline"} size="sm" onClick={() => applyCatalogFilter("ACTIVE")}>Active</Button>
                    <Button variant={catalogFilter === "INACTIVE" ? "default" : "outline"} size="sm" onClick={() => applyCatalogFilter("INACTIVE")}>Inactive</Button>
                    <span className="ml-auto text-xs text-muted-foreground">
                      Showing {paginatedCatalog.items.length} of {filteredCatalog.length}
                    </span>
                  </div>
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader className="bg-muted/10"><TableRow className="hover:bg-transparent border-border/50"><TableHead>Tier</TableHead><TableHead>Division</TableHead><TableHead>Label</TableHead><TableHead>Price</TableHead><TableHead>Catalog</TableHead><TableHead>SKU</TableHead><TableHead className="text-center">Issued</TableHead><TableHead className="text-right">Actions</TableHead></TableRow></TableHeader>
                      <TableBody>
                        {isCatalogLoading ? <TableRow><TableCell colSpan={8} className="py-12 text-center"><Loader2 className="h-6 w-6 animate-spin text-primary mx-auto" /></TableCell></TableRow> : filteredCatalog.length === 0 ? <TableRow><TableCell colSpan={8} className="py-12 text-center text-muted-foreground">No catalog entries found.</TableCell></TableRow> : paginatedCatalog.items.map((item) => <TableRow key={item.id} className="hover:bg-muted/30 border-border/50"><TableCell><Badge variant="outline">{pretty(item.skillTier)}</Badge></TableCell><TableCell>{pretty(item.tierType)}</TableCell><TableCell>{item.label ?? "-"}</TableCell><TableCell>{money(item.storeSku?.priceCoins, item.storeSku?.currency)}</TableCell><TableCell><Badge variant="outline">{item.isActive ? "Active" : "Inactive"}</Badge></TableCell><TableCell><Badge variant="outline">{item.storeSku?.isActive ? "Active" : "Inactive"}</Badge></TableCell><TableCell className="text-center">{item.instanceCount}</TableCell><TableCell><div className="flex justify-end gap-2"><Button size="icon" variant="outline" disabled={!canManage} onClick={() => startEdit(item)}><Pencil className="h-4 w-4" /></Button><Button size="icon" variant="outline" disabled={!canManage || item.instanceCount > 0 || isDeleting} onClick={() => setDeleteConfirm(item)}><Trash2 className="h-4 w-4" /></Button></div></TableCell></TableRow>)}
                      </TableBody>
                    </Table>
                  </div>
                  {!isCatalogLoading && filteredCatalog.length > PAGE_SIZE && (
                    <div className="flex items-center justify-between border-t border-border/50 px-6 py-4">
                      <span className="text-xs text-muted-foreground">Page {paginatedCatalog.page} of {paginatedCatalog.totalPages}</span>
                      <div className="flex gap-2">
                        <Button variant="outline" size="sm" disabled={paginatedCatalog.page <= 1} onClick={() => setCatalogPage((current) => Math.max(1, current - 1))}>Previous</Button>
                        <Button variant="outline" size="sm" disabled={paginatedCatalog.page >= paginatedCatalog.totalPages} onClick={() => setCatalogPage((current) => Math.min(paginatedCatalog.totalPages, current + 1))}>Next</Button>
                      </div>
                    </div>
                  )}
                </Card>
              </TabsContent>}

              {canViewPromoCards && <TabsContent value="instances" className="m-0">
                <Card className="border-border/50 bg-card/50 backdrop-blur-sm shadow-sm overflow-hidden">
                  <div className="flex flex-wrap items-center gap-2 border-b border-border/50 bg-muted/5 px-6 py-4">
                    <Button variant={instanceFilter === "ALL" ? "default" : "outline"} size="sm" onClick={() => applyInstanceFilter("ALL")}>All</Button>
                    <Button variant={instanceFilter === "OWNED" ? "default" : "outline"} size="sm" onClick={() => applyInstanceFilter("OWNED")}>Owned</Button>
                    <Button variant={instanceFilter === "LISTED" ? "default" : "outline"} size="sm" onClick={() => applyInstanceFilter("LISTED")}>Listed</Button>
                    <Button variant={instanceFilter === "CONSUMED" ? "default" : "outline"} size="sm" onClick={() => applyInstanceFilter("CONSUMED")}>Consumed</Button>
                    <Button variant={instanceFilter === "RESERVED" ? "default" : "outline"} size="sm" onClick={() => applyInstanceFilter("RESERVED")}>Reserved</Button>
                    <Button variant={instanceFilter === "VOIDED" ? "default" : "outline"} size="sm" onClick={() => applyInstanceFilter("VOIDED")}>Voided</Button>
                    <span className="ml-auto text-xs text-muted-foreground">
                      Showing {paginatedInstances.items.length} of {filteredInstances.length}
                    </span>
                  </div>
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader className="bg-muted/10"><TableRow className="hover:bg-transparent border-border/50"><TableHead>Holder</TableHead><TableHead>Card</TableHead><TableHead>Code</TableHead><TableHead>Status</TableHead><TableHead>Source</TableHead><TableHead>Value</TableHead><TableHead className="text-right">Actions</TableHead></TableRow></TableHeader>
                      <TableBody>
                        {isInstancesLoading ? <TableRow><TableCell colSpan={7} className="py-12 text-center"><Loader2 className="h-6 w-6 animate-spin text-primary mx-auto" /></TableCell></TableRow> : filteredInstances.length === 0 ? <TableRow><TableCell colSpan={7} className="py-12 text-center text-muted-foreground">No issued cards found.</TableCell></TableRow> : paginatedInstances.items.map((item) => <TableRow key={item.id} className="hover:bg-muted/30 border-border/50"><TableCell><div className="font-medium">{nameOf(item.user)}</div><div className="text-xs text-muted-foreground">{item.user.email ?? item.user.id}</div></TableCell><TableCell><div className="font-medium">{pretty(item.skillTier)} {pretty(item.tierType)}</div><div className="text-xs text-muted-foreground">{item.catalog?.label ?? item.provenance}</div></TableCell><TableCell className="font-mono text-xs">{item.verificationCode}</TableCell><TableCell><Badge variant="outline">{pretty(item.status)}</Badge></TableCell><TableCell><div className="font-medium">{pretty(item.provenance)}</div><div className="text-xs text-muted-foreground">{item.sourceLeagueSeason?.league.name ?? item.consumedByRegistration?.league.name ?? (item.marketplaceListing ? "Marketplace" : "Direct issue")}</div></TableCell><TableCell>{money(item.valueCoins, item.currency)}</TableCell><TableCell><div className="flex justify-end"><Button variant="outline" size="sm" disabled={!canManage || !(item.status === "OWNED" || item.status === "LISTED") || isVoiding} onClick={() => setVoidConfirm(item)}><Ban className="mr-2 h-4 w-4" />Void</Button></div></TableCell></TableRow>)}
                      </TableBody>
                    </Table>
                  </div>
                  {!isInstancesLoading && filteredInstances.length > PAGE_SIZE && (
                    <div className="flex items-center justify-between border-t border-border/50 px-6 py-4">
                      <span className="text-xs text-muted-foreground">Page {paginatedInstances.page} of {paginatedInstances.totalPages}</span>
                      <div className="flex gap-2">
                        <Button variant="outline" size="sm" disabled={paginatedInstances.page <= 1} onClick={() => setInstancePage((current) => Math.max(1, current - 1))}>Previous</Button>
                        <Button variant="outline" size="sm" disabled={paginatedInstances.page >= paginatedInstances.totalPages} onClick={() => setInstancePage((current) => Math.min(paginatedInstances.totalPages, current + 1))}>Next</Button>
                      </div>
                    </div>
                  )}
                </Card>
              </TabsContent>}

              {canViewPromoCards && <TabsContent value="marketplace" className="m-0">
                <Card className="border-border/50 bg-card/50 backdrop-blur-sm shadow-sm overflow-hidden">
                  <div className="flex flex-wrap items-center gap-2 border-b border-border/50 bg-muted/5 px-6 py-4">
                    <Button variant={listingFilter === "ALL" ? "default" : "outline"} size="sm" onClick={() => applyListingFilter("ALL")}>All</Button>
                    <Button variant={listingFilter === "ACTIVE" ? "default" : "outline"} size="sm" onClick={() => applyListingFilter("ACTIVE")}>Active</Button>
                    <Button variant={listingFilter === "SOLD" ? "default" : "outline"} size="sm" onClick={() => applyListingFilter("SOLD")}>Sold</Button>
                    <Button variant={listingFilter === "CANCELLED" ? "default" : "outline"} size="sm" onClick={() => applyListingFilter("CANCELLED")}>Cancelled</Button>
                    <span className="ml-auto text-xs text-muted-foreground">
                      Showing {paginatedListings.items.length} of {filteredListings.length}
                    </span>
                  </div>
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader className="bg-muted/10"><TableRow className="hover:bg-transparent border-border/50"><TableHead>Seller</TableHead><TableHead>Buyer</TableHead><TableHead>Card</TableHead><TableHead>Price</TableHead><TableHead>Status</TableHead><TableHead>Owner</TableHead><TableHead className="text-right">Actions</TableHead></TableRow></TableHeader>
                      <TableBody>
                        {isListingsLoading ? <TableRow><TableCell colSpan={7} className="py-12 text-center"><Loader2 className="h-6 w-6 animate-spin text-primary mx-auto" /></TableCell></TableRow> : filteredListings.length === 0 ? <TableRow><TableCell colSpan={7} className="py-12 text-center text-muted-foreground">No marketplace listings found.</TableCell></TableRow> : paginatedListings.items.map((item) => <TableRow key={item.id} className="hover:bg-muted/30 border-border/50"><TableCell><div className="font-medium">{nameOf(item.seller)}</div><div className="text-xs text-muted-foreground">{item.seller.email ?? item.seller.id}</div></TableCell><TableCell><div className="font-medium">{nameOf(item.buyer)}</div><div className="text-xs text-muted-foreground">{item.buyer?.email ?? "-"}</div></TableCell><TableCell><div className="font-medium">{pretty(item.cardInstance.skillTier)} {pretty(item.cardInstance.tierType)}</div><div className="text-xs text-muted-foreground">{item.cardInstance.catalog?.label ?? item.cardInstance.verificationCode}</div></TableCell><TableCell>{money(item.priceCoins, item.currency)}</TableCell><TableCell><Badge variant="outline">{pretty(item.status)}</Badge></TableCell><TableCell><div className="font-medium">{nameOf(item.cardInstance.user)}</div><div className="text-xs text-muted-foreground">{item.cardInstance.status}</div></TableCell><TableCell><div className="flex justify-end"><Button variant="outline" size="sm" disabled={!canManage || item.status !== "ACTIVE" || isCancelling} onClick={() => setListingCancelConfirm(item)}><Store className="mr-2 h-4 w-4" />Cancel</Button></div></TableCell></TableRow>)}
                      </TableBody>
                    </Table>
                  </div>
                  {!isListingsLoading && filteredListings.length > PAGE_SIZE && (
                    <div className="flex items-center justify-between border-t border-border/50 px-6 py-4">
                      <span className="text-xs text-muted-foreground">Page {paginatedListings.page} of {paginatedListings.totalPages}</span>
                      <div className="flex gap-2">
                        <Button variant="outline" size="sm" disabled={paginatedListings.page <= 1} onClick={() => setListingPage((current) => Math.max(1, current - 1))}>Previous</Button>
                        <Button variant="outline" size="sm" disabled={paginatedListings.page >= paginatedListings.totalPages} onClick={() => setListingPage((current) => Math.min(paginatedListings.totalPages, current + 1))}>Next</Button>
                      </div>
                    </div>
                  )}
                </Card>
              </TabsContent>}

              {canViewPromoCards && <TabsContent value="orders" className="m-0">
                <Card className="border-border/50 bg-card/50 backdrop-blur-sm shadow-sm overflow-hidden">
                  <CardHeader className="border-b border-border/50 bg-muted/10"><CardTitle>Store Orders</CardTitle><CardDescription>Track direct store purchases for promotional cards.</CardDescription></CardHeader>
                  <div className="flex flex-wrap items-center gap-2 border-b border-border/50 bg-muted/5 px-6 py-4">
                    <Button variant={orderFilter === "ALL" ? "default" : "outline"} size="sm" onClick={() => applyOrderFilter("ALL")}>All</Button>
                    <Button variant={orderFilter === "PENDING" ? "default" : "outline"} size="sm" onClick={() => applyOrderFilter("PENDING")}>Pending</Button>
                    <Button variant={orderFilter === "SUCCEEDED" ? "default" : "outline"} size="sm" onClick={() => applyOrderFilter("SUCCEEDED")}>Succeeded</Button>
                    <Button variant={orderFilter === "FAILED" ? "default" : "outline"} size="sm" onClick={() => applyOrderFilter("FAILED")}>Failed</Button>
                    <span className="ml-auto text-xs text-muted-foreground">
                      Showing {paginatedOrders.items.length} of {filteredStoreOrders.length}
                    </span>
                  </div>
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader className="bg-muted/10"><TableRow className="hover:bg-transparent border-border/50"><TableHead>Buyer</TableHead><TableHead>Card</TableHead><TableHead>Amount</TableHead><TableHead>Status</TableHead><TableHead>Payment Intent</TableHead><TableHead>Created</TableHead><TableHead className="text-right">Actions</TableHead></TableRow></TableHeader>
                      <TableBody>
                        {isStoreOrdersLoading ? <TableRow><TableCell colSpan={7} className="py-12 text-center"><Loader2 className="h-6 w-6 animate-spin text-primary mx-auto" /></TableCell></TableRow> : filteredStoreOrders.length === 0 ? <TableRow><TableCell colSpan={7} className="py-12 text-center text-muted-foreground">No store orders found.</TableCell></TableRow> : paginatedOrders.items.map((item) => <TableRow key={item.id} className="hover:bg-muted/30 border-border/50"><TableCell><div className="font-medium">{nameOf(item.user)}</div><div className="text-xs text-muted-foreground">{item.user.email ?? item.user.id}</div></TableCell><TableCell><div className="font-medium">{pretty(item.sku.catalog.skillTier)} {pretty(item.sku.catalog.tierType)}</div><div className="text-xs text-muted-foreground">{item.sku.catalog.label ?? item.sku.id}</div></TableCell><TableCell>{money(item.amountCents, item.currency)}</TableCell><TableCell><Badge variant="outline">{pretty(item.status)}</Badge></TableCell><TableCell className="font-mono text-xs">{item.stripePaymentIntentId ?? "-"}</TableCell><TableCell><div className="font-medium">{new Date(item.createdAt).toLocaleDateString()}</div><div className="text-xs text-muted-foreground">{new Date(item.createdAt).toLocaleTimeString()}</div></TableCell><TableCell><div className="flex justify-end"><Button variant="outline" size="sm" disabled={!canManage || item.status !== "PENDING" || !item.stripePaymentIntentId || isReverifyingOrder} onClick={() => handleReverifyStoreOrder(item)}>{isReverifyingOrder ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <RefreshCw className="mr-2 h-4 w-4" />}Reverify</Button></div></TableCell></TableRow>)}
                      </TableBody>
                    </Table>
                  </div>
                  {!isStoreOrdersLoading && filteredStoreOrders.length > PAGE_SIZE && (
                    <div className="flex items-center justify-between border-t border-border/50 px-6 py-4">
                      <span className="text-xs text-muted-foreground">Page {paginatedOrders.page} of {paginatedOrders.totalPages}</span>
                      <div className="flex gap-2">
                        <Button variant="outline" size="sm" disabled={paginatedOrders.page <= 1} onClick={() => setOrderPage((current) => Math.max(1, current - 1))}>Previous</Button>
                        <Button variant="outline" size="sm" disabled={paginatedOrders.page >= paginatedOrders.totalPages} onClick={() => setOrderPage((current) => Math.min(paginatedOrders.totalPages, current + 1))}>Next</Button>
                      </div>
                    </div>
                  )}
                </Card>
              </TabsContent>}

              {canViewFinancials && <TabsContent value="rates" className="space-y-6 m-0">
                <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                  <div className="space-y-2">
                    <h2 className="text-lg font-semibold tracking-tight">Marketplace Rate Card</h2>
                    <p className="text-sm text-muted-foreground">Set the reference price, listing margin, and timed-listing cap for each pass type.</p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Button type="button" variant="outline" size="sm" className="gap-2" onClick={() => refetchRates()} disabled={isRatesFetching}>
                      {isRatesFetching ? <Loader2 className="size-4 animate-spin" /> : <RefreshCw className="size-4" />}
                      Refresh
                    </Button>
                    <Button type="button" size="sm" className="gap-2" onClick={saveAllDirtyRates} disabled={!hasDirtyRates || isSavingAny || isRatesFetching}>
                      {isSavingAny ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" />}
                      Save all changes
                    </Button>
                  </div>
                </div>

                {isRatesLoading ? (
                  <div className="flex justify-center py-24">
                    <Loader2 className="size-10 animate-spin text-muted-foreground" />
                  </div>
                ) : sortedDrafts.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-border bg-card/50 py-16 text-center text-muted-foreground">
                    No catalog rows found.
                  </div>
                ) : (
                  <TooltipProvider delayDuration={200}>
                    <div className="overflow-hidden rounded-2xl border border-border/80 bg-card shadow-sm">
                      <div className="border-b border-border/60 bg-muted/30 px-4 py-3 sm:px-6">
                        <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                          <Info className="size-3.5 shrink-0" />
                          <span>
                            {dirtyIds.size > 0 ? `${dirtyIds.size} unsaved change(s). Use Save on a row or Save all changes.` : "All rows match saved values."}
                          </span>
                        </div>
                      </div>
                      <Table>
                        <TableHeader className="sticky top-0 z-20 bg-card shadow-[0_1px_0_0_hsl(var(--border))]">
                          <TableRow className="hover:bg-transparent">
                            <TableHead className="min-w-[200px] pl-6 font-semibold text-foreground">Pass type</TableHead>
                            <TableHead className="w-[100px] font-semibold text-foreground">Skill</TableHead>
                            <TableHead className="w-[120px] font-semibold text-foreground">Division</TableHead>
                            <TableHead className="w-[120px]">
                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <span className="inline-flex cursor-help items-center gap-1 font-semibold text-foreground">Reference<Info className="size-3.5 text-muted-foreground" /></span>
                                </TooltipTrigger>
                                <TooltipContent className="max-w-xs" side="top">Standard list price midpoint (USD) for this catalog row.</TooltipContent>
                              </Tooltip>
                            </TableHead>
                            <TableHead className="w-[88px]">
                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <span className="inline-flex cursor-help items-center gap-1 font-semibold text-foreground">± %<Info className="size-3.5 text-muted-foreground" /></span>
                                </TooltipTrigger>
                                <TooltipContent className="max-w-xs" side="top">Half-width around reference (e.g. 10% means 90%–110% of reference).</TooltipContent>
                              </Tooltip>
                            </TableHead>
                            <TableHead className="w-[100px]">
                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <span className="inline-flex cursor-help items-center gap-1 font-semibold text-foreground">Max h<Info className="size-3.5 text-muted-foreground" /></span>
                                </TooltipTrigger>
                                <TooltipContent className="max-w-xs" side="top">Max hours for a timed listing. Leave empty for no cap.</TooltipContent>
                              </Tooltip>
                            </TableHead>
                            <TableHead className="min-w-[140px] text-muted-foreground">Allowed list range</TableHead>
                            <TableHead className="w-[160px] pr-6 text-right font-semibold text-foreground">Actions</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {sortedDrafts.map((draft) => {
                            const dirty = dirtyIds.has(draft.catalogId);
                            const saving = savingId === draft.catalogId;
                            const rangeLabel = listPriceRangeLabel(draft.referenceDollars, draft.marginPercent);
                            return (
                              <TableRow key={draft.catalogId} className={cn(dirty && "bg-amber-500/[0.06]")}>
                                <TableCell className="pl-6 align-top">
                                  <div className="space-y-1">
                                    <p className="font-semibold leading-tight text-foreground">{draft.label}</p>
                                    <p className="font-mono text-[10px] text-muted-foreground break-all">{draft.catalogId}</p>
                                  </div>
                                </TableCell>
                                <TableCell className="align-top"><Badge variant="secondary" className="font-mono text-[10px]">{draft.skillTier}</Badge></TableCell>
                                <TableCell className="align-top"><Badge variant="outline" className="font-mono text-[10px]">{draft.tierType}</Badge></TableCell>
                                <TableCell className="align-top">
                                  <div className="relative max-w-[7rem]">
                                    <span className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">$</span>
                                    <Input className="h-9 pl-6 text-sm tabular-nums" value={draft.referenceDollars} onChange={(e) => updateDraft(draft.catalogId, "referenceDollars", e.target.value)} />
                                  </div>
                                </TableCell>
                                <TableCell className="align-top"><Input type="number" step="0.1" min={0} max={100} className="h-9 w-[4.5rem] text-sm tabular-nums" value={draft.marginPercent} onChange={(e) => updateDraft(draft.catalogId, "marginPercent", e.target.value)} /></TableCell>
                                <TableCell className="align-top"><Input placeholder="—" className="h-9 w-[5rem] text-sm tabular-nums" value={draft.maxWindowHours} onChange={(e) => updateDraft(draft.catalogId, "maxWindowHours", e.target.value)} /></TableCell>
                                <TableCell className="align-top"><span className="text-sm tabular-nums text-muted-foreground">{rangeLabel}</span></TableCell>
                                <TableCell className="pr-6 align-top">
                                  <div className="flex flex-wrap justify-end gap-1.5">
                                    <Button type="button" variant="ghost" size="sm" className="h-8 px-2 text-xs" disabled={!dirty || saving} onClick={() => resetRateRow(draft.catalogId)}>
                                      <RotateCcw className="size-3.5" />
                                      Reset
                                    </Button>
                                    <Button type="button" size="sm" className="h-8 gap-1 px-3 text-xs" disabled={!dirty || saving || isSavingAny} onClick={() => saveRateRow(draft.catalogId)}>
                                      {saving ? <Loader2 className="size-3.5 animate-spin" /> : <Save className="size-3.5" />}
                                      Save
                                    </Button>
                                  </div>
                                </TableCell>
                              </TableRow>
                            );
                          })}
                        </TableBody>
                      </Table>
                    </div>
                  </TooltipProvider>
                )}
              </TabsContent>}
            </Tabs>

            <Dialog open={!!deleteConfirm} onOpenChange={(open) => !open && setDeleteConfirm(null)}>
              <DialogContent className="sm:max-w-[520px]">
                <DialogHeader>
                  <DialogTitle>Delete Catalog Entry</DialogTitle>
                  <DialogDescription>
                    This will permanently remove{" "}
                    <span className="font-semibold text-foreground">
                      {deleteConfirm ? `${pretty(deleteConfirm.skillTier)} ${pretty(deleteConfirm.tierType)}` : "this catalog entry"}
                    </span>
                    . This action cannot be undone.
                  </DialogDescription>
                </DialogHeader>
                {deleteConfirm && (
                  <div className="rounded-xl border border-border/60 bg-muted/20 p-4 text-sm">
                    <div className="font-medium">{deleteConfirm.label ?? `${pretty(deleteConfirm.skillTier)} ${pretty(deleteConfirm.tierType)}`}</div>
                    <div className="mt-1 text-xs text-muted-foreground">{money(deleteConfirm.storeSku?.priceCoins, deleteConfirm.storeSku?.currency)}</div>
                  </div>
                )}
                <DialogFooter>
                  <Button variant="outline" onClick={() => setDeleteConfirm(null)} disabled={isDeleting}>Cancel</Button>
                  <Button variant="destructive" onClick={removeCatalog} disabled={!deleteConfirm || isDeleting}>
                    {isDeleting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Trash2 className="mr-2 h-4 w-4" />}
                    Confirm Delete
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>

            <Dialog open={!!voidConfirm} onOpenChange={(open) => !open && setVoidConfirm(null)}>
              <DialogContent className="sm:max-w-[520px]">
                <DialogHeader>
                  <DialogTitle>Void Promotional Card</DialogTitle>
                  <DialogDescription>
                    This will permanently void{" "}
                    <span className="font-semibold text-foreground">
                      {voidConfirm ? `${pretty(voidConfirm.skillTier)} ${pretty(voidConfirm.tierType)}` : "this card"}
                    </span>{" "}
                    for{" "}
                    <span className="font-semibold text-foreground">
                      {voidConfirm ? nameOf(voidConfirm.user) : "this user"}
                    </span>.
                  </DialogDescription>
                </DialogHeader>
                {voidConfirm && (
                  <div className="rounded-xl border border-border/60 bg-muted/20 p-4 text-sm">
                    <div className="font-medium">{voidConfirm.catalog?.label ?? `${pretty(voidConfirm.skillTier)} ${pretty(voidConfirm.tierType)}`}</div>
                    <div className="mt-1 text-xs text-muted-foreground">Code: {voidConfirm.verificationCode}</div>
                  </div>
                )}
                <DialogFooter>
                  <Button variant="outline" onClick={() => setVoidConfirm(null)} disabled={isVoiding}>Cancel</Button>
                  <Button variant="destructive" onClick={handleVoidCard} disabled={!voidConfirm || isVoiding}>
                    {isVoiding ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Ban className="mr-2 h-4 w-4" />}
                    Confirm Void
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>

            <Dialog open={!!listingCancelConfirm} onOpenChange={(open) => !open && setListingCancelConfirm(null)}>
              <DialogContent className="sm:max-w-[520px]">
                <DialogHeader>
                  <DialogTitle>Cancel Marketplace Listing</DialogTitle>
                  <DialogDescription>
                    This will remove{" "}
                    <span className="font-semibold text-foreground">
                      {listingCancelConfirm ? `${pretty(listingCancelConfirm.cardInstance.skillTier)} ${pretty(listingCancelConfirm.cardInstance.tierType)}` : "this listing"}
                    </span>{" "}
                    from the marketplace.
                  </DialogDescription>
                </DialogHeader>
                {listingCancelConfirm && (
                  <div className="rounded-xl border border-border/60 bg-muted/20 p-4 text-sm">
                    <div className="font-medium">{listingCancelConfirm.cardInstance.catalog?.label ?? `${pretty(listingCancelConfirm.cardInstance.skillTier)} ${pretty(listingCancelConfirm.cardInstance.tierType)}`}</div>
                    <div className="mt-1 text-xs text-muted-foreground">
                      Seller: {nameOf(listingCancelConfirm.seller)} · {money(listingCancelConfirm.priceCoins, listingCancelConfirm.currency)}
                    </div>
                  </div>
                )}
                <DialogFooter>
                  <Button variant="outline" onClick={() => setListingCancelConfirm(null)} disabled={isCancelling}>Keep Listed</Button>
                  <Button variant="destructive" onClick={handleCancelListing} disabled={!listingCancelConfirm || isCancelling}>
                    {isCancelling ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Store className="mr-2 h-4 w-4" />}
                    Confirm Cancel
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
        </main>
      </div>
    </RouteGuard>
  );
}

export default function AdminPromotionalCardsPage() {
  return (
    <Suspense
      fallback={
        <div className="flex h-screen items-center justify-center bg-muted/10">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      }
    >
      <AdminPromotionalCardsPageContent />
    </Suspense>
  );
}

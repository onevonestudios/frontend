"use client";

import { useEffect, useRef, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Loader2,
  RefreshCw,
  Rocket,
  Search,
  Gamepad2,
  Monitor,
  Globe2,
  Calendar,
  Mail,
  User,
  Star,
  CheckCircle2,
  Filter,
  Users,
} from "lucide-react";
import { format } from "date-fns";
import { RouteGuard } from "@/components/auth/RouteGuard";
import { useGetMeQuery } from "@/lib/redux/features/users/usersApiSlice";
import {
  useGetPilotApplicationsAdminQuery,
  type PilotApplicationAdminItem,
} from "@/lib/redux/features/pilotApplications/pilotApplicationsApiSlice";
import { DashboardHeader } from "@/components/dashboard/DashboardHeader";
import { DashboardSidebar } from "@/components/dashboard/DashboardSidebar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { PILOT_COUNTRY_NAMES } from "@/lib/pilot-country-names";

const PAGE_SIZE = 25;

const PLATFORM_LABELS: Record<string, string> = {
  ps5: "PlayStation 5",
  xbox: "Xbox Series X/S",
  pc: "PC",
};

const VERSION_LABELS: Record<string, string> = {
  fc25: "FC 25",
  fc26: "FC 26",
};

const SKILL_LABELS: Record<string, string> = {
  beginner: "Beginner",
  intermediate: "Intermediate",
  advanced: "Advanced",
  elite: "Elite",
};

const SKILL_COLORS: Record<string, string> = {
  beginner: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
  intermediate: "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400",
  advanced: "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400",
  elite: "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400",
};

function labelOrRaw(
  map: Record<string, string>,
  value: string,
): string {
  return map[value] ?? value;
}

function getInitials(name: string) {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .substring(0, 2)
    .toUpperCase();
}

export default function AdminPilotApplicationsPage() {
  const { data: user, isLoading: isUserLoading } = useGetMeQuery();
  const isNewUser = !user?.profile?.displayName;
  const [isLeftCollapsed, setIsLeftCollapsed] = useState(false);
  const [page, setPage] = useState(1);
  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [filterPlatform, setFilterPlatform] = useState("all");
  const [filterSkillLevel, setFilterSkillLevel] = useState("all");
  const [filterCountry, setFilterCountry] = useState("all");
  const [detailItem, setDetailItem] = useState<PilotApplicationAdminItem | null>(null);
  const searchBaselineRef = useRef(searchInput);

  useEffect(() => {
    const t = setTimeout(() => {
      setDebouncedSearch(searchInput);
      if (searchBaselineRef.current !== searchInput) {
        searchBaselineRef.current = searchInput;
        setPage(1);
      }
    }, 300);
    return () => clearTimeout(t);
  }, [searchInput]);

  const handleFilterChange = (setter: React.Dispatch<React.SetStateAction<string>>) => (value: string) => {
    setter(value);
    setPage(1);
  };

  const { data, isLoading, isFetching, refetch } =
    useGetPilotApplicationsAdminQuery({
      page,
      limit: PAGE_SIZE,
      search: debouncedSearch.trim() || undefined,
      platform: filterPlatform !== "all" ? filterPlatform : undefined,
      skillLevel: filterSkillLevel !== "all" ? filterSkillLevel : undefined,
      country: filterCountry !== "all" ? filterCountry : undefined,
    });

  const items = data?.items ?? [];
  const totalPages = data?.totalPages ?? 0;
  const total = data?.total ?? 0;

  return (
    <RouteGuard
      requireAuth
      requireAdmin
      requiredPermissions={["VIEW_PILOT_APPLICATIONS"]}
    >
      <div className="flex h-screen overflow-hidden bg-muted/10 font-display">
        <DashboardSidebar
          isCollapsed={isLeftCollapsed}
          setIsCollapsed={setIsLeftCollapsed}
          isNewUser={isNewUser}
          activePath="/admin/pilot-applications"
        />
        <main className="flex-1 overflow-y-auto flex flex-col relative z-0">
          <DashboardHeader
            user={user}
            isUserLoading={isUserLoading}
            isNewUser={isNewUser}
          />

          <div className="flex-1 p-4 md:p-8 space-y-6 max-w-[1600px] w-full mx-auto">
            {/* Header Section */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="p-3 rounded-2xl bg-primary/10 text-primary shadow-sm border border-primary/20">
                  <Rocket className="size-7" />
                </div>
                <div>
                  <h1 className="text-3xl font-black font-heading tracking-tight text-foreground">
                    Pilot Analytics Dashboard
                  </h1>
                  <p className="text-sm font-medium text-muted-foreground mt-1">
                    Analyze and review submissions for the exclusive pilot program.
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => refetch()}
                  disabled={isFetching}
                  className="rounded-xl shadow-sm border-border/50 h-10 px-4 font-bold"
                >
                  <RefreshCw className={`size-4 mr-2 ${isFetching ? "animate-spin" : ""}`} />
                  Refresh Data
                </Button>
              </div>
            </div>

            {/* Analytics Summary Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <Card className="border-border/50 shadow-sm bg-background/50 backdrop-blur-sm">
                <CardContent className="p-6 flex flex-col justify-center">
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-sm font-bold text-muted-foreground uppercase tracking-wider">Total Matching</span>
                    <div className="p-2 rounded-lg bg-primary/10 text-primary">
                      <Users className="size-4" />
                    </div>
                  </div>
                  <div className="flex items-baseline gap-2">
                    <span className="text-4xl font-black font-heading tracking-tight">{total}</span>
                    <span className="text-sm font-medium text-muted-foreground">applications</span>
                  </div>
                </CardContent>
              </Card>
              
              {/* Filter Cards */}
              <Card className="border-border/50 shadow-sm bg-background/50 backdrop-blur-sm">
                <CardContent className="p-6 flex flex-col justify-center space-y-2">
                  <span className="text-sm font-bold text-muted-foreground uppercase tracking-wider flex items-center gap-2">
                    <Gamepad2 className="size-4" /> Platform
                  </span>
                  <Select value={filterPlatform} onValueChange={handleFilterChange(setFilterPlatform)}>
                    <SelectTrigger className="w-full bg-background border-border/50 font-semibold">
                      <SelectValue placeholder="All Platforms" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Platforms</SelectItem>
                      <SelectItem value="ps5">PlayStation 5</SelectItem>
                      <SelectItem value="xbox">Xbox Series X/S</SelectItem>
                      <SelectItem value="pc">PC</SelectItem>
                    </SelectContent>
                  </Select>
                </CardContent>
              </Card>

              <Card className="border-border/50 shadow-sm bg-background/50 backdrop-blur-sm">
                <CardContent className="p-6 flex flex-col justify-center space-y-2">
                  <span className="text-sm font-bold text-muted-foreground uppercase tracking-wider flex items-center gap-2">
                    <Star className="size-4" /> Skill Level
                  </span>
                  <Select value={filterSkillLevel} onValueChange={handleFilterChange(setFilterSkillLevel)}>
                    <SelectTrigger className="w-full bg-background border-border/50 font-semibold">
                      <SelectValue placeholder="All Skill Levels" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Skill Levels</SelectItem>
                      <SelectItem value="beginner">Beginner</SelectItem>
                      <SelectItem value="intermediate">Intermediate</SelectItem>
                      <SelectItem value="advanced">Advanced</SelectItem>
                      <SelectItem value="elite">Elite</SelectItem>
                    </SelectContent>
                  </Select>
                </CardContent>
              </Card>

              <Card className="border-border/50 shadow-sm bg-background/50 backdrop-blur-sm">
                <CardContent className="p-6 flex flex-col justify-center space-y-2">
                  <span className="text-sm font-bold text-muted-foreground uppercase tracking-wider flex items-center gap-2">
                    <Globe2 className="size-4" /> Country
                  </span>
                  <Select value={filterCountry} onValueChange={handleFilterChange(setFilterCountry)}>
                    <SelectTrigger className="w-full bg-background border-border/50 font-semibold">
                      <SelectValue placeholder="All Countries" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Countries</SelectItem>
                      {PILOT_COUNTRY_NAMES.map((c) => (
                        <SelectItem key={c} value={c}>{c}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </CardContent>
              </Card>
            </div>

            {/* Main Content Card */}
            <Card className="border-border/50 shadow-md rounded-2xl overflow-hidden bg-background/50 backdrop-blur-sm">
              <CardHeader className="pb-4 border-b border-border/50 bg-muted/20">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <CardTitle className="text-lg font-bold">Applications Directory</CardTitle>
                    <CardDescription>Browse through the filtered applications</CardDescription>
                  </div>
                  <div className="relative w-full sm:w-96">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                    <Input
                      placeholder="Search by name, email, or gamertag..."
                      className="pl-9 h-10 rounded-xl border-border/50 bg-background focus-visible:ring-primary/20"
                      value={searchInput}
                      onChange={(e) => setSearchInput(e.target.value)}
                    />
                  </div>
                </div>
              </CardHeader>
              <CardContent className="p-0">
                {isLoading ? (
                  <div className="flex flex-col items-center justify-center py-32 text-muted-foreground gap-4">
                    <Loader2 className="size-8 animate-spin text-primary/50" />
                    <p className="text-sm font-medium animate-pulse">Loading applications...</p>
                  </div>
                ) : items.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-32 text-center px-4">
                    <div className="size-16 rounded-full bg-muted/50 flex items-center justify-center mb-4">
                      <Filter className="size-8 text-muted-foreground/50" />
                    </div>
                    <h3 className="text-lg font-bold text-foreground mb-1">No applications found</h3>
                    <p className="text-sm text-muted-foreground max-w-sm">
                      We couldn&apos;t find any applications matching your current filters and search criteria.
                    </p>
                    <Button 
                      variant="link" 
                      onClick={() => {
                        setSearchInput("");
                        setFilterPlatform("all");
                        setFilterSkillLevel("all");
                        setFilterCountry("all");
                      }}
                      className="mt-4 text-primary font-bold"
                    >
                      Clear all filters
                    </Button>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader className="bg-muted/30">
                        <TableRow className="hover:bg-transparent border-border/50">
                          <TableHead className="w-[250px] pl-6">Applicant</TableHead>
                          <TableHead>Platform</TableHead>
                          <TableHead>Skill Level</TableHead>
                          <TableHead>Country</TableHead>
                          <TableHead>Submitted</TableHead>
                          <TableHead className="text-right pr-6">Action</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {items.map((row) => (
                          <TableRow
                            key={row.id}
                            className="cursor-pointer group hover:bg-muted/30 transition-colors border-border/50"
                            onClick={() => setDetailItem(row)}
                          >
                            <TableCell className="pl-6 py-4">
                              <div className="flex items-center gap-3">
                                <Avatar className="size-10 border border-border/50 shadow-sm">
                                  <AvatarFallback className="bg-primary/5 text-primary font-bold text-xs">
                                    {getInitials(row.fullName)}
                                  </AvatarFallback>
                                </Avatar>
                                <div className="flex flex-col min-w-0">
                                  <span className="font-bold text-sm truncate text-foreground group-hover:text-primary transition-colors">
                                    {row.fullName}
                                  </span>
                                  <span className="text-xs text-muted-foreground truncate">
                                    {row.email}
                                  </span>
                                </div>
                              </div>
                            </TableCell>
                            <TableCell>
                              <div className="flex flex-col gap-1">
                                <div className="flex items-center gap-1.5">
                                  {row.platform === "pc" ? (
                                    <Monitor className="size-3.5 text-muted-foreground" />
                                  ) : (
                                    <Gamepad2 className="size-3.5 text-muted-foreground" />
                                  )}
                                  <span className="text-sm font-medium">
                                    {labelOrRaw(PLATFORM_LABELS, row.platform)}
                                  </span>
                                </div>
                                <span className="text-xs text-muted-foreground">
                                  {labelOrRaw(VERSION_LABELS, row.preferredVersion)}
                                </span>
                              </div>
                            </TableCell>
                            <TableCell>
                              <Badge 
                                variant="outline" 
                                className={`font-bold border-transparent ${SKILL_COLORS[row.skillLevel] || "bg-muted text-muted-foreground"}`}
                              >
                                {labelOrRaw(SKILL_LABELS, row.skillLevel)}
                              </Badge>
                            </TableCell>
                            <TableCell>
                              <div className="flex items-center gap-1.5 text-sm font-medium">
                                <Globe2 className="size-3.5 text-muted-foreground" />
                                {row.country}
                              </div>
                            </TableCell>
                            <TableCell>
                              <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
                                <Calendar className="size-3.5" />
                                {format(new Date(row.createdAt), "MMM d, yyyy")}
                              </div>
                            </TableCell>
                            <TableCell className="text-right pr-6">
                              <Button
                                variant="ghost"
                                size="sm"
                                className="rounded-lg font-semibold"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setDetailItem(row);
                                }}
                              >
                                Review
                              </Button>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                )}

                {totalPages > 1 && (
                  <div className="flex items-center justify-between px-6 py-4 border-t border-border/50 bg-muted/10">
                    <p className="text-sm font-medium text-muted-foreground">
                      Showing page <span className="text-foreground">{page}</span> of <span className="text-foreground">{totalPages}</span>
                    </p>
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        className="rounded-xl h-9 px-4"
                        disabled={page <= 1 || isFetching}
                        onClick={() => setPage((p) => Math.max(1, p - 1))}
                      >
                        <ChevronLeft className="size-4 mr-1" />
                        Prev
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        className="rounded-xl h-9 px-4"
                        disabled={page >= totalPages || isFetching}
                        onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                      >
                        Next
                        <ChevronRight className="size-4 ml-1" />
                      </Button>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </main>
      </div>

      {/* Detail Sheet */}
      <Sheet open={!!detailItem} onOpenChange={(open) => !open && setDetailItem(null)}>
        <SheetContent className="w-full sm:max-w-md md:max-w-lg p-0 flex flex-col border-l-border/50 shadow-2xl">
          <SheetHeader className="p-6 pb-4 border-b border-border/50 bg-muted/10 text-left">
            <div className="flex items-center gap-4 mb-2">
              <Avatar className="size-14 border-2 border-background shadow-sm">
                <AvatarFallback className="bg-primary/10 text-primary font-black text-lg">
                  {detailItem ? getInitials(detailItem.fullName) : ""}
                </AvatarFallback>
              </Avatar>
              <div>
                <SheetTitle className="text-2xl font-black font-heading tracking-tight">
                  {detailItem?.fullName}
                </SheetTitle>
                <SheetDescription className="flex items-center gap-1.5 mt-1 font-medium">
                  <Mail className="size-3.5" />
                  {detailItem?.email}
                </SheetDescription>
              </div>
            </div>
          </SheetHeader>
          
          <ScrollArea className="flex-1 p-6">
            {detailItem && (
              <div className="space-y-8 pb-8">
                {/* Gaming Profile */}
                <div className="space-y-4">
                  <h3 className="text-sm font-black uppercase tracking-widest text-muted-foreground flex items-center gap-2">
                    <User className="size-4 text-primary" />
                    Gaming Profile
                  </h3>
                  <Card className="border-border/50 shadow-sm rounded-xl overflow-hidden">
                    <div className="grid grid-cols-1 sm:grid-cols-2 divide-y sm:divide-y-0 sm:divide-x divide-border/50">
                      <div className="p-4 space-y-1 bg-muted/5">
                        <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Gamertag</span>
                        <p className="font-bold text-foreground">{detailItem.gamertag}</p>
                      </div>
                      <div className="p-4 space-y-1 bg-muted/5">
                        <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Skill Level</span>
                        <div>
                          <Badge 
                            variant="outline" 
                            className={`font-bold border-transparent mt-0.5 ${SKILL_COLORS[detailItem.skillLevel] || "bg-muted text-muted-foreground"}`}
                          >
                            {labelOrRaw(SKILL_LABELS, detailItem.skillLevel)}
                          </Badge>
                        </div>
                      </div>
                    </div>
                  </Card>
                </div>

                {/* Platform Details */}
                <div className="space-y-4">
                  <h3 className="text-sm font-black uppercase tracking-widest text-muted-foreground flex items-center gap-2">
                    <Gamepad2 className="size-4 text-primary" />
                    Platform Details
                  </h3>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="p-4 rounded-xl border border-border/50 bg-background shadow-sm space-y-1.5">
                      <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Hardware</span>
                      <div className="flex items-center gap-2 font-semibold">
                        {detailItem.platform === "pc" ? (
                          <Monitor className="size-4 text-muted-foreground" />
                        ) : (
                          <Gamepad2 className="size-4 text-muted-foreground" />
                        )}
                        {labelOrRaw(PLATFORM_LABELS, detailItem.platform)}
                      </div>
                    </div>
                    <div className="p-4 rounded-xl border border-border/50 bg-background shadow-sm space-y-1.5">
                      <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Game Version</span>
                      <p className="font-semibold">{labelOrRaw(VERSION_LABELS, detailItem.preferredVersion)}</p>
                    </div>
                  </div>
                </div>

                {/* Demographics */}
                <div className="space-y-4">
                  <h3 className="text-sm font-black uppercase tracking-widest text-muted-foreground flex items-center gap-2">
                    <Globe2 className="size-4 text-primary" />
                    Demographics
                  </h3>
                  <div className="p-4 rounded-xl border border-border/50 bg-background shadow-sm flex items-center justify-between">
                    <span className="text-sm font-bold text-muted-foreground">Country of Residence</span>
                    <span className="font-semibold">{detailItem.country}</span>
                  </div>
                </div>

                {/* Additional Info */}
                <div className="space-y-4">
                  <h3 className="text-sm font-black uppercase tracking-widest text-muted-foreground flex items-center gap-2">
                    <Star className="size-4 text-primary" />
                    Excitement Note
                  </h3>
                  <div className="p-5 rounded-xl border border-border/50 bg-muted/20 shadow-inner">
                    {detailItem.excitementNote?.trim() ? (
                      <p className="text-sm leading-relaxed text-foreground italic">
                        &quot;{detailItem.excitementNote}&quot;
                      </p>
                    ) : (
                      <p className="text-sm text-muted-foreground italic">No note provided.</p>
                    )}
                  </div>
                </div>

                {/* Metadata */}
                <div className="pt-4 border-t border-border/50 space-y-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-muted-foreground uppercase tracking-wider">Submitted On</span>
                    <span className="font-medium text-foreground">
                      {format(new Date(detailItem.createdAt), "MMMM d, yyyy 'at' h:mm a")}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-muted-foreground uppercase tracking-wider">Terms Agreed</span>
                    <span className="flex items-center gap-1 font-medium text-emerald-600 dark:text-emerald-400">
                      <CheckCircle2 className="size-3.5" /> Yes
                    </span>
                  </div>
                </div>
              </div>
            )}
          </ScrollArea>
        </SheetContent>
      </Sheet>
    </RouteGuard>
  );
}

"use client";

import { useState } from "react";
import { RouteGuard } from "@/components/auth/RouteGuard";
import {
  useGetAntiCheatMetricsQuery,
  useGetFraudPatternsQuery,
} from "@/lib/redux/features/anti-cheat/antiCheatApiSlice";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Shield,
  Activity,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Camera,
  Video,
  Radio,
  Loader2,
  BarChart3,
  Users,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

import { DashboardHeader } from "@/components/dashboard/DashboardHeader";
import { DashboardSidebar } from "@/components/dashboard/DashboardSidebar";
import { useGetMeQuery } from "@/lib/redux/features/users/usersApiSlice";

function MetricCard({
  title,
  value,
  icon: Icon,
  description,
}: {
  title: string;
  value: string | number;
  icon: React.ComponentType<{ className?: string }>;
  description?: string;
}) {
  return (
    <div className="p-6 rounded-2xl border border-border/50 bg-card/50 backdrop-blur-sm shadow-sm relative overflow-hidden group">
      <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
        <Icon className="w-16 h-16" />
      </div>
      <div className="flex items-center gap-3 mb-3">
        <div className="p-2 bg-primary/10 rounded-lg">
          <Icon className="h-5 w-5 text-primary" />
        </div>
        <p className="text-sm font-bold uppercase tracking-wider text-muted-foreground">{title}</p>
      </div>
      <p className="text-4xl font-black font-heading tracking-tight">{value}</p>
      {description && (
        <p className="text-sm font-medium text-muted-foreground mt-2">{description}</p>
      )}
    </div>
  );
}

const PAGE_SIZE = 5;

function AdminAntiCheatContent() {
  const [windowDays, setWindowDays] = useState(30);
  const [isLeftCollapsed, setIsLeftCollapsed] = useState(false);
  const [collusionPage, setCollusionPage] = useState(1);
  const [winTradingPage, setWinTradingPage] = useState(1);

  const { data: user, isLoading: isUserLoading } = useGetMeQuery();
  const isNewUser = !user?.profile?.displayName;

  const { data: metrics, isLoading } = useGetAntiCheatMetricsQuery(
    { days: windowDays },
    { pollingInterval: 60000 }
  );
  const { data: patterns } = useGetFraudPatternsQuery();

  return (
    <div className="flex h-screen overflow-hidden bg-muted/10 font-display selection:bg-primary/20">
      <DashboardSidebar
        isCollapsed={isLeftCollapsed}
        setIsCollapsed={setIsLeftCollapsed}
        isNewUser={isNewUser}
        activePath="/admin/anti-cheat"
      />
      <main className="flex-1 overflow-y-auto overflow-x-hidden flex flex-col pt-0 relative z-0 scroll-smooth">
        <DashboardHeader user={user} isUserLoading={isUserLoading} isNewUser={isNewUser} />
        
        {/* Decorative Background */}
        <div className="absolute top-0 left-0 w-full h-[500px] bg-gradient-to-b from-primary/10 via-primary/5 to-transparent pointer-events-none -z-10" />
        <div className="absolute top-0 right-0 w-[800px] h-[800px] bg-primary/5 blur-[120px] rounded-full pointer-events-none -z-10" />

        <div className="p-6 lg:p-10 flex-1 space-y-8 max-w-[1600px] mx-auto w-full">
          {/* Header Section */}
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="space-y-4">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-bold uppercase tracking-wider">
                <Shield className="size-4" />
                System Health
              </div>
              <h1 className="text-4xl md:text-5xl font-black font-heading tracking-tight text-foreground">
                Anti-Cheat Dashboard
              </h1>
              <p className="text-muted-foreground mt-2 text-base md:text-lg max-w-2xl leading-relaxed">
                Monitor system health, risk distributions, and automated fraud detection metrics.
              </p>
            </div>
            
            <div className="flex items-center gap-3 bg-card/50 backdrop-blur-sm border border-border/50 p-2 rounded-2xl shadow-sm">
              <div className="px-3 py-1 text-sm font-bold uppercase tracking-wider text-muted-foreground">Time Window</div>
              <Select
                value={String(windowDays)}
                onValueChange={(v) => setWindowDays(parseInt(v, 10))}
              >
                <SelectTrigger className="w-40 bg-background border-border/50 rounded-xl">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="7">Last 7 days</SelectItem>
                  <SelectItem value="30">Last 30 days</SelectItem>
                  <SelectItem value="90">Last 90 days</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {isLoading || !metrics ? (
            <div className="flex justify-center py-32">
              <Loader2 className="h-12 w-12 animate-spin text-primary/50" />
            </div>
          ) : (
            <div className="space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <MetricCard
                  title="Match Rooms"
                  value={metrics.overview.totalMatchRooms}
                  icon={Users}
                />
                <MetricCard
                  title="Proofs Submitted"
                  value={metrics.overview.totalProofsSubmitted}
                  icon={Activity}
                />
                <MetricCard
                  title="Risk Assessments"
                  value={metrics.overview.totalRiskAssessments}
                  icon={BarChart3}
                />
                <MetricCard
                  title="Avg Risk Score"
                  value={metrics.rates.averageRiskScore}
                  icon={AlertTriangle}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <MetricCard
                  title="Auto-Approve Rate"
                  value={`${Math.round(metrics.rates.autoApproveRate * 100)}%`}
                  icon={CheckCircle2}
                  description={`${metrics.riskDistribution.autoApproved} auto-approved`}
                />
                <MetricCard
                  title="False Positive Rate"
                  value={`${Math.round(metrics.rates.falsePositiveRate * 100)}%`}
                  icon={AlertTriangle}
                  description="Flagged but approved by admin"
                />
                <MetricCard
                  title="Fraud Detection Rate"
                  value={`${Math.round(metrics.rates.fraudDetectionRate * 100)}%`}
                  icon={XCircle}
                  description={`${metrics.reviewOutcomes.rejected} confirmed fraud`}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="p-6 rounded-2xl border border-border/50 bg-card/50 backdrop-blur-sm shadow-sm">
                  <h3 className="font-bold text-lg mb-6 flex items-center gap-2">
                    <Activity className="size-5 text-primary" />
                    Risk Distribution
                  </h3>
                  <div className="space-y-4">
                    {[
                      {
                        label: "Auto Approved",
                        value: metrics.riskDistribution.autoApproved,
                        color: "bg-emerald-500",
                      },
                      {
                        label: "Soft Flagged",
                        value: metrics.riskDistribution.softFlagged,
                        color: "bg-amber-500",
                      },
                      {
                        label: "Hard Flagged",
                        value: metrics.riskDistribution.hardFlagged,
                        color: "bg-orange-500",
                      },
                      {
                        label: "Blocked",
                        value: metrics.riskDistribution.blocked,
                        color: "bg-rose-500",
                      },
                    ].map((item) => {
                      const total = metrics.overview.totalRiskAssessments || 1;
                      const pct = Math.round((item.value / total) * 100);
                      return (
                        <div key={item.label} className="flex items-center gap-4">
                          <div className={`h-3 w-3 rounded-full ${item.color} shadow-[0_0_10px_rgba(0,0,0,0.2)]`} />
                          <span className="text-sm font-medium w-32">{item.label}</span>
                          <div className="flex-1 h-2.5 bg-muted rounded-full overflow-hidden">
                            <div
                              className={`h-full ${item.color} transition-all duration-1000 ease-out`}
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                          <span className="text-sm font-mono font-bold w-12 text-right">
                            {item.value}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="p-6 rounded-2xl border border-border/50 bg-card/50 backdrop-blur-sm shadow-sm">
                  <h3 className="font-bold text-lg mb-6 flex items-center gap-2">
                    <Camera className="size-5 text-primary" />
                    Proof Type Adoption
                  </h3>
                  <div className="space-y-4">
                    {[
                      {
                        label: "Screenshot",
                        icon: Camera,
                        value: metrics.proofTypeAdoption.screenshot,
                      },
                      {
                        label: "Video",
                        icon: Video,
                        value: metrics.proofTypeAdoption.video,
                      },
                      {
                        label: "Stream",
                        icon: Radio,
                        value: metrics.proofTypeAdoption.stream,
                      },
                    ].map((item) => {
                      const total = metrics.overview.totalProofsSubmitted || 1;
                      const pct = Math.round((item.value / total) * 100);
                      return (
                        <div key={item.label} className="flex items-center gap-4">
                          <div className="p-2 bg-muted rounded-lg">
                            <item.icon className="h-4 w-4 text-muted-foreground" />
                          </div>
                          <span className="text-sm font-medium w-24">{item.label}</span>
                          <div className="flex-1 h-2.5 bg-muted rounded-full overflow-hidden">
                            <div
                              className="h-full bg-primary transition-all duration-1000 ease-out"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                          <span className="text-sm font-mono font-bold w-16 text-right">
                            {item.value} <span className="text-muted-foreground text-xs font-normal">({pct}%)</span>
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="p-6 rounded-2xl border border-border/50 bg-card/50 backdrop-blur-sm shadow-sm">
                <h3 className="font-bold text-lg mb-6 flex items-center gap-2">
                  <Shield className="size-5 text-primary" />
                  Review Outcomes
                </h3>
                <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                  <div className="flex flex-col p-4 bg-muted/30 rounded-xl border border-border/50">
                    <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1">Pending</span>
                    <span className="text-2xl font-black font-mono">{metrics.reviewOutcomes.pending}</span>
                  </div>
                  <div className="flex flex-col p-4 bg-emerald-500/10 rounded-xl border border-emerald-500/20">
                    <span className="text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 mb-1">Approved</span>
                    <span className="text-2xl font-black font-mono text-emerald-600 dark:text-emerald-400">{metrics.reviewOutcomes.approved}</span>
                  </div>
                  <div className="flex flex-col p-4 bg-rose-500/10 rounded-xl border border-rose-500/20">
                    <span className="text-xs font-bold uppercase tracking-wider text-rose-600 dark:text-rose-400 mb-1">Rejected</span>
                    <span className="text-2xl font-black font-mono text-rose-600 dark:text-rose-400">{metrics.reviewOutcomes.rejected}</span>
                  </div>
                  <div className="flex flex-col p-4 bg-amber-500/10 rounded-xl border border-amber-500/20">
                    <span className="text-xs font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400 mb-1">Escalated</span>
                    <span className="text-2xl font-black font-mono text-amber-600 dark:text-amber-400">{metrics.reviewOutcomes.escalated}</span>
                  </div>
                  <div className="flex flex-col p-4 bg-blue-500/10 rounded-xl border border-blue-500/20">
                    <span className="text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400 mb-1">Info Requested</span>
                    <span className="text-2xl font-black font-mono text-blue-600 dark:text-blue-400">{metrics.reviewOutcomes.infoRequested}</span>
                  </div>
                </div>
              </div>

              {patterns && (
                <div className="space-y-6">
                  <h2 className="text-2xl font-black font-heading tracking-tight flex items-center gap-3">
                    <div className="p-2 bg-rose-500/10 rounded-xl text-rose-500 border border-rose-500/20">
                      <AlertTriangle className="size-5" />
                    </div>
                    Fraud Pattern Detection
                  </h2>

                  {patterns.collusion.length > 0 && (() => {
                    const total = patterns.collusion.length;
                    const totalPages = Math.ceil(total / PAGE_SIZE);
                    const start = (collusionPage - 1) * PAGE_SIZE;
                    const page = patterns.collusion.slice(start, start + PAGE_SIZE);
                    return (
                      <div className="border border-border/50 rounded-2xl bg-card/50 backdrop-blur-sm shadow-sm overflow-hidden">
                        <div className="px-6 py-4 border-b border-border/50 flex items-center justify-between">
                          <h3 className="font-bold text-sm uppercase tracking-wider text-muted-foreground">Collusion Patterns</h3>
                          <span className="text-xs font-bold text-muted-foreground">{total} pattern{total !== 1 ? "s" : ""}</span>
                        </div>
                        <Table>
                          <TableHeader className="bg-muted/30">
                            <TableRow className="hover:bg-transparent border-border/50">
                              <TableHead className="font-bold text-sm uppercase tracking-wider">Player Pair</TableHead>
                              <TableHead className="font-bold text-sm uppercase tracking-wider">Matches (24h)</TableHead>
                              <TableHead className="font-bold text-sm uppercase tracking-wider">Alternating Wins</TableHead>
                              <TableHead className="font-bold text-sm uppercase tracking-wider">Suspicion Score</TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {page.map((p, i) => (
                              <TableRow key={start + i} className="hover:bg-muted/30 border-border/50">
                                <TableCell className="text-sm font-bold">
                                  {p.player1Name} <span className="text-muted-foreground mx-1 font-normal">vs</span> {p.player2Name}
                                </TableCell>
                                <TableCell className="font-mono">{p.matchCount}</TableCell>
                                <TableCell>
                                  {p.alternatingWins ? (
                                    <Badge variant="destructive" className="rounded-md">Yes</Badge>
                                  ) : (
                                    <Badge variant="outline" className="rounded-md">No</Badge>
                                  )}
                                </TableCell>
                                <TableCell>
                                  <Badge
                                    variant={
                                      p.suspicionScore > 70
                                        ? "destructive"
                                        : p.suspicionScore > 40
                                          ? "secondary"
                                          : "outline"
                                    }
                                    className="rounded-md px-2 py-1"
                                  >
                                    {p.suspicionScore}
                                  </Badge>
                                </TableCell>
                              </TableRow>
                            ))}
                          </TableBody>
                        </Table>
                        {totalPages > 1 && (
                          <div className="px-6 py-3 border-t border-border/50 flex items-center justify-between">
                            <span className="text-xs font-medium text-muted-foreground">
                              Page {collusionPage} of {totalPages}
                            </span>
                            <div className="flex items-center gap-1">
                              <Button
                                variant="outline"
                                size="sm"
                                className="h-8 w-8 p-0 rounded-lg"
                                disabled={collusionPage <= 1}
                                onClick={() => setCollusionPage((p) => p - 1)}
                              >
                                <ChevronLeft className="size-4" />
                              </Button>
                              <Button
                                variant="outline"
                                size="sm"
                                className="h-8 w-8 p-0 rounded-lg"
                                disabled={collusionPage >= totalPages}
                                onClick={() => setCollusionPage((p) => p + 1)}
                              >
                                <ChevronRight className="size-4" />
                              </Button>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })()}

                  {patterns.winTrading.length > 0 && (() => {
                    const total = patterns.winTrading.length;
                    const totalPages = Math.ceil(total / PAGE_SIZE);
                    const start = (winTradingPage - 1) * PAGE_SIZE;
                    const page = patterns.winTrading.slice(start, start + PAGE_SIZE);
                    return (
                      <div className="border border-border/50 rounded-2xl bg-card/50 backdrop-blur-sm shadow-sm overflow-hidden">
                        <div className="px-6 py-4 border-b border-border/50 flex items-center justify-between">
                          <h3 className="font-bold text-sm uppercase tracking-wider text-muted-foreground">Win Trading Patterns</h3>
                          <span className="text-xs font-bold text-muted-foreground">{total} pattern{total !== 1 ? "s" : ""}</span>
                        </div>
                        <Table>
                          <TableHeader className="bg-muted/30">
                            <TableRow className="hover:bg-transparent border-border/50">
                              <TableHead className="font-bold text-sm uppercase tracking-wider">Player Pair</TableHead>
                              <TableHead className="font-bold text-sm uppercase tracking-wider">Total Matches</TableHead>
                              <TableHead className="font-bold text-sm uppercase tracking-wider">Win Split</TableHead>
                              <TableHead className="font-bold text-sm uppercase tracking-wider">Alternating</TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {page.map((p, i) => (
                              <TableRow key={start + i} className="hover:bg-muted/30 border-border/50">
                                <TableCell className="text-sm font-bold">
                                  {p.player1Name} <span className="text-muted-foreground mx-1 font-normal">vs</span> {p.player2Name}
                                </TableCell>
                                <TableCell className="font-mono">{p.totalMatches}</TableCell>
                                <TableCell className="font-mono text-sm">
                                  {p.player1Wins}W – {p.player2Wins}W
                                </TableCell>
                                <TableCell>
                                  {p.alternatingPattern ? (
                                    <Badge variant="destructive" className="rounded-md">Yes</Badge>
                                  ) : (
                                    <Badge variant="outline" className="rounded-md">No</Badge>
                                  )}
                                </TableCell>
                              </TableRow>
                            ))}
                          </TableBody>
                        </Table>
                        {totalPages > 1 && (
                          <div className="px-6 py-3 border-t border-border/50 flex items-center justify-between">
                            <span className="text-xs font-medium text-muted-foreground">
                              Page {winTradingPage} of {totalPages}
                            </span>
                            <div className="flex items-center gap-1">
                              <Button
                                variant="outline"
                                size="sm"
                                className="h-8 w-8 p-0 rounded-lg"
                                disabled={winTradingPage <= 1}
                                onClick={() => setWinTradingPage((p) => p - 1)}
                              >
                                <ChevronLeft className="size-4" />
                              </Button>
                              <Button
                                variant="outline"
                                size="sm"
                                className="h-8 w-8 p-0 rounded-lg"
                                disabled={winTradingPage >= totalPages}
                                onClick={() => setWinTradingPage((p) => p + 1)}
                              >
                                <ChevronRight className="size-4" />
                              </Button>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })()}

                  {patterns.collusion.length === 0 &&
                    patterns.winTrading.length === 0 && (
                      <div className="flex flex-col items-center justify-center py-12 px-4 text-center border border-dashed border-border/50 rounded-2xl bg-muted/10">
                        <div className="size-12 rounded-full bg-emerald-500/10 flex items-center justify-center mb-3">
                          <CheckCircle2 className="size-6 text-emerald-500" />
                        </div>
                        <h3 className="text-lg font-bold">All Clear</h3>
                        <p className="text-muted-foreground text-sm max-w-sm mt-1">
                          No suspicious patterns detected in the current window.
                        </p>
                      </div>
                    )}
                </div>
              )}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

export default function AdminAntiCheatPage() {
  return (
    <RouteGuard requireAdmin requiredPermissions={["VIEW_MATCH_REVIEWS"]}>
      <AdminAntiCheatContent />
    </RouteGuard>
  );
}

"use client";

import { useState } from "react";
import { RouteGuard } from "@/components/auth/RouteGuard";
import { useGetMeQuery } from "@/lib/redux/features/users/usersApiSlice";
import { DashboardHeader } from "@/components/dashboard/DashboardHeader";
import { DashboardSidebar } from "@/components/dashboard/DashboardSidebar";
import {
  useGetMyReputationQuery,
  useGetMyReputationHistoryQuery,
} from "@/lib/redux/features/reputation/reputationApiSlice";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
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
  TrendingUp,
  TrendingDown,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Loader2,
  Activity,
  History,
} from "lucide-react";
import { format } from "date-fns";
import { cn } from "@/lib/utils";

function tierBadge(tier: string) {
  switch (tier) {
    case "TRUSTED":
      return <Badge className="bg-emerald-500/10 text-emerald-500 border-emerald-500/20 px-3 py-1 text-xs font-black uppercase tracking-widest">Trusted</Badge>;
    case "STANDARD":
      return <Badge variant="secondary" className="px-3 py-1 text-xs font-black uppercase tracking-widest">Standard</Badge>;
    case "WATCHED":
      return <Badge className="bg-amber-500/10 text-amber-500 border-amber-500/20 px-3 py-1 text-xs font-black uppercase tracking-widest">Watched</Badge>;
    case "RESTRICTED":
      return <Badge variant="destructive" className="px-3 py-1 text-xs font-black uppercase tracking-widest">Restricted</Badge>;
    default:
      return <Badge variant="outline" className="px-3 py-1 text-xs font-black uppercase tracking-widest">{tier}</Badge>;
  }
}

function eventIcon(event: string) {
  if (event.includes("VERIFIED") || event.includes("CLEARED")) {
    return <CheckCircle2 className="size-4 text-emerald-500" />;
  }
  if (event.includes("FRAUD") || event.includes("BAD_FAITH")) {
    return <XCircle className="size-4 text-rose-500" />;
  }
  return <AlertTriangle className="size-4 text-amber-500" />;
}

export default function TrustDashboardPage() {
  const { data: user, isLoading: isUserLoading } = useGetMeQuery();
  const [isLeftCollapsed, setIsLeftCollapsed] = useState(false);
  const isNewUser = !user?.profile?.displayName;

  const { data: reputation, isLoading: repLoading } = useGetMyReputationQuery(undefined, {
    skip: !user,
  });
  const { data: history } = useGetMyReputationHistoryQuery({ limit: 30 }, {
    skip: !user,
  });

  return (
    <RouteGuard requireAuth>
      <div className="flex h-screen overflow-hidden bg-muted/10 font-display selection:bg-primary/20">
        <DashboardSidebar
          isCollapsed={isLeftCollapsed}
          setIsCollapsed={setIsLeftCollapsed}
          isNewUser={isNewUser}
          activePath="/dashboard/trust"
        />
        <main className="flex-1 overflow-y-auto overflow-x-hidden flex flex-col pt-0 relative z-0 scroll-smooth">
          <DashboardHeader user={user} isUserLoading={isUserLoading} isNewUser={isNewUser} />
          
          {/* Decorative Background */}
          <div className="absolute top-0 left-0 w-full h-[500px] bg-gradient-to-b from-primary/10 via-primary/5 to-transparent pointer-events-none -z-10" />
          <div className="absolute top-0 right-0 w-[800px] h-[800px] bg-primary/5 blur-[120px] rounded-full pointer-events-none -z-10" />

          <div className="p-6 lg:p-10 flex-1 space-y-10 max-w-[1600px] mx-auto w-full">
            {/* Header Section */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
              <div className="space-y-4">
                <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-bold uppercase tracking-wider">
                  <Shield className="size-4" />
                  Anti-Cheat
                </div>
                <h1 className="text-4xl md:text-5xl font-black font-heading tracking-tight text-foreground">
                  Trust Score
                </h1>
                <p className="text-muted-foreground mt-2 text-base md:text-lg max-w-2xl leading-relaxed">
                  Your verification reputation. Maintain a high score to enjoy reduced proof requirements and challenge exemptions.
                </p>
              </div>
            </div>

            {repLoading ? (
              <div className="flex justify-center py-20">
                <Loader2 className="size-10 animate-spin text-primary" />
              </div>
            ) : !reputation ? (
              <div className="flex flex-col items-center justify-center py-32 text-center rounded-[2.5rem] border border-border/50 bg-gradient-to-br from-card to-card/50">
                <div className="size-24 rounded-3xl bg-muted flex items-center justify-center mb-8 ring-1 ring-border/50">
                  <Shield className="size-12 text-muted-foreground/50" />
                </div>
                <h3 className="text-3xl font-black font-heading mb-3">No reputation data</h3>
                <p className="text-muted-foreground font-medium max-w-md text-lg leading-relaxed">
                  Play verified matches to start building your trust score.
                </p>
              </div>
            ) : (
              <div className="space-y-8">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="p-8 rounded-[2rem] border border-border/50 bg-card/90 backdrop-blur-xl flex flex-col items-center justify-center text-center hover:-translate-y-1 transition-transform duration-300 shadow-sm">
                    <div className="size-16 rounded-2xl bg-primary/10 flex items-center justify-center mb-4">
                      <Activity className="size-8 text-primary" />
                    </div>
                    <p className="text-5xl font-black font-heading tracking-tight">{reputation.reputationScore}</p>
                    <p className="text-sm font-bold text-muted-foreground uppercase tracking-widest mt-2">Reputation Score</p>
                    <Progress value={reputation.reputationScore / 10} className="mt-6 h-3 w-full max-w-[200px]" />
                    <div className="mt-6">{tierBadge(reputation.tier)}</div>
                  </div>

                  <div className="p-8 rounded-[2rem] border border-border/50 bg-card/90 backdrop-blur-xl flex flex-col items-center justify-center text-center hover:-translate-y-1 transition-transform duration-300 shadow-sm">
                    <div className="size-16 rounded-2xl bg-emerald-500/10 flex items-center justify-center mb-4">
                      <CheckCircle2 className="size-8 text-emerald-500" />
                    </div>
                    <p className="text-5xl font-black font-heading tracking-tight text-emerald-500">
                      {reputation.verifiedMatchesCount}
                    </p>
                    <p className="text-sm font-bold text-muted-foreground uppercase tracking-widest mt-2">Verified Matches</p>
                  </div>

                  <div className="p-8 rounded-[2rem] border border-border/50 bg-card/90 backdrop-blur-xl flex flex-col items-center justify-center text-center hover:-translate-y-1 transition-transform duration-300 shadow-sm">
                    <div className="size-16 rounded-2xl bg-amber-500/10 flex items-center justify-center mb-4">
                      <AlertTriangle className="size-8 text-amber-500" />
                    </div>
                    <p className="text-5xl font-black font-heading tracking-tight text-amber-500">
                      {reputation.flaggedMatchesCount}
                    </p>
                    <p className="text-sm font-bold text-muted-foreground uppercase tracking-widest mt-2">Flagged Matches</p>
                  </div>
                </div>

                <div className="p-8 rounded-[2rem] border border-border/50 bg-gradient-to-br from-card to-muted/10 relative overflow-hidden">
                  <div className="absolute top-0 left-0 w-1/3 h-px bg-gradient-to-r from-primary/50 to-transparent" />
                  <h3 className="text-xl font-black font-heading uppercase tracking-tight mb-3">Tier Benefits</h3>
                  <p className="text-base text-muted-foreground mb-6">{reputation.benefits}</p>
                  <div className="flex flex-wrap gap-4">
                    {reputation.proofReduction && (
                      <Badge variant="outline" className="gap-2 px-4 py-2 text-sm font-bold bg-background/50 backdrop-blur-md">
                        <CheckCircle2 className="size-4 text-emerald-500" />
                        Reduced Proof
                      </Badge>
                    )}
                    {reputation.challengeExempt && (
                      <Badge variant="outline" className="gap-2 px-4 py-2 text-sm font-bold bg-background/50 backdrop-blur-md">
                        <Shield className="size-4 text-primary" />
                        Challenge Exempt
                      </Badge>
                    )}
                    {reputation.mandatoryReview && (
                      <Badge variant="destructive" className="gap-2 px-4 py-2 text-sm font-bold">
                        <AlertTriangle className="size-4" />
                        All Matches Reviewed
                      </Badge>
                    )}
                  </div>
                </div>

                <div>
                  <div className="flex items-center gap-3 mb-6">
                    <div className="p-2 bg-muted rounded-xl">
                      <History className="size-5 text-foreground" />
                    </div>
                    <h2 className="text-2xl font-black font-heading uppercase tracking-tight">Recent Activity</h2>
                  </div>
                  
                  <div className="border border-border/50 rounded-[2rem] overflow-hidden bg-card/50 backdrop-blur-sm">
                    <Table>
                      <TableHeader className="bg-muted/50">
                        <TableRow className="hover:bg-transparent">
                          <TableHead className="font-bold uppercase tracking-wider text-xs h-12">Event</TableHead>
                          <TableHead className="font-bold uppercase tracking-wider text-xs h-12">Change</TableHead>
                          <TableHead className="font-bold uppercase tracking-wider text-xs h-12">Score</TableHead>
                          <TableHead className="font-bold uppercase tracking-wider text-xs h-12">Date</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {history?.history && history.history.length > 0 ? (
                          history.history.map((item) => (
                            <TableRow key={item.id} className="hover:bg-muted/30 transition-colors">
                              <TableCell>
                                <div className="flex items-center gap-3">
                                  <div className="p-2 bg-background rounded-lg border border-border/50 shadow-sm">
                                    {eventIcon(item.event)}
                                  </div>
                                  <span className="font-bold text-sm">
                                    {item.event.replace(/_/g, " ")}
                                  </span>
                                </div>
                              </TableCell>
                              <TableCell>
                                <span
                                  className={cn(
                                    "flex items-center gap-1.5 font-black text-sm px-3 py-1 rounded-lg w-fit",
                                    item.scoreDelta >= 0
                                      ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                                      : "bg-rose-500/10 text-rose-600 dark:text-rose-400"
                                  )}
                                >
                                  {item.scoreDelta >= 0 ? (
                                    <TrendingUp className="size-3.5" />
                                  ) : (
                                    <TrendingDown className="size-3.5" />
                                  )}
                                  {item.scoreDelta > 0 ? "+" : ""}
                                  {item.scoreDelta}
                                </span>
                              </TableCell>
                              <TableCell className="font-black font-heading text-lg">
                                {item.scoreAfter}
                              </TableCell>
                              <TableCell className="text-sm font-medium text-muted-foreground">
                                {format(new Date(item.createdAt), "MMM d, HH:mm")}
                              </TableCell>
                            </TableRow>
                          ))
                        ) : (
                          <TableRow>
                            <TableCell
                              colSpan={4}
                              className="text-center py-12 text-muted-foreground font-medium"
                            >
                              No reputation history yet. Play verified matches to build trust.
                            </TableCell>
                          </TableRow>
                        )}
                      </TableBody>
                    </Table>
                  </div>
                </div>
              </div>
            )}
          </div>
        </main>
      </div>
    </RouteGuard>
  );
}

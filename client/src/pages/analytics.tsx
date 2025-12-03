import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { StatsCard, StatsGrid } from "@/components/stats-card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  ReadinessDistributionChart,
  CompletionFunnelChart,
  CohortBreakdownChart,
} from "@/components/analytics-charts";
import { useToast } from "@/hooks/use-toast";
import { 
  BarChart3, 
  Download, 
  TrendingUp, 
  Users, 
  Target,
  CheckCircle,
  RefreshCw
} from "lucide-react";

interface AnalyticsData {
  distribution: { range: string; count: number }[];
  funnel: { stage: string; count: number; percentage: number }[];
  cohortBreakdown: { type: string; count: number }[];
  metrics: {
    totalDiagnostics: number;
    completedDiagnostics: number;
    avgComposite: number;
    highConfidenceRate: number;
    totalCohorts: number;
    activeCohorts: number;
  };
}

export default function AnalyticsPage() {
  const { toast } = useToast();

  // Fetch analytics from API
  const { data: analytics, isLoading, refetch } = useQuery<AnalyticsData>({
    queryKey: ['/api/analytics'],
  });

  const handleExport = (type: string) => {
    toast({
      title: "Export Started",
      description: `Preparing ${type} data export...`,
    });
  };

  const handleRefresh = () => {
    refetch();
    toast({
      title: "Refreshing",
      description: "Updating analytics data...",
    });
  };

  // Calculate derived metrics
  const completionRate = analytics?.metrics 
    ? Math.round((analytics.metrics.completedDiagnostics / Math.max(analytics.metrics.totalDiagnostics, 1)) * 100)
    : 0;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-3">
            <BarChart3 className="w-8 h-8 text-primary" />
            Analytics
          </h1>
          <p className="text-muted-foreground mt-1">
            Track diagnostic completion, readiness trends, and outcomes
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={handleRefresh} data-testid="button-refresh">
            <RefreshCw className="w-4 h-4 mr-2" />
            Refresh
          </Button>
          <Button onClick={() => handleExport("all")} data-testid="button-export-all">
            <Download className="w-4 h-4 mr-2" />
            Export Report
          </Button>
        </div>
      </div>

      {/* Key Metrics */}
      {isLoading ? (
        <StatsGrid columns={4}>
          {[1, 2, 3, 4].map((i) => (
            <Card key={i}>
              <CardContent className="p-6">
                <Skeleton className="h-4 w-24 mb-2" />
                <Skeleton className="h-8 w-16 mb-2" />
                <Skeleton className="h-3 w-32" />
              </CardContent>
            </Card>
          ))}
        </StatsGrid>
      ) : (
        <StatsGrid columns={4}>
          <StatsCard
            title="Diagnostic Completion"
            value={`${completionRate}%`}
            icon={CheckCircle}
            description={`${analytics?.metrics.completedDiagnostics || 0} of ${analytics?.metrics.totalDiagnostics || 0} completed`}
          />
          <StatsCard
            title="High Confidence Rate"
            value={`${analytics?.metrics.highConfidenceRate || 0}%`}
            icon={Target}
            description="Scores with 85%+ confidence"
          />
          <StatsCard
            title="Avg. Readiness"
            value={`${analytics?.metrics.avgComposite || 0}%`}
            icon={TrendingUp}
            description="Average composite score"
          />
          <StatsCard
            title="Active Cohorts"
            value={analytics?.metrics.activeCohorts || 0}
            icon={Users}
            description={`${analytics?.metrics.totalCohorts || 0} total cohorts`}
          />
        </StatsGrid>
      )}

      {/* Tabs for different views */}
      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList>
          <TabsTrigger value="overview" data-testid="tab-overview">Overview</TabsTrigger>
          <TabsTrigger value="diagnostics" data-testid="tab-diagnostics">Diagnostics</TabsTrigger>
          <TabsTrigger value="cohorts" data-testid="tab-cohorts">Cohorts</TabsTrigger>
          <TabsTrigger value="experiment" data-testid="tab-experiment">Pilot Results</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          {isLoading ? (
            <div className="grid lg:grid-cols-2 gap-6">
              <Card><CardContent className="p-6"><Skeleton className="h-64 w-full" /></CardContent></Card>
              <Card><CardContent className="p-6"><Skeleton className="h-64 w-full" /></CardContent></Card>
            </div>
          ) : (
            <>
              <div className="grid lg:grid-cols-2 gap-6">
                <ReadinessDistributionChart data={analytics?.distribution || []} />
                <CohortBreakdownChart data={analytics?.cohortBreakdown || []} />
              </div>
              <CompletionFunnelChart data={analytics?.funnel || []} />
            </>
          )}
        </TabsContent>

        <TabsContent value="diagnostics" className="space-y-6">
          {isLoading ? (
            <div className="grid lg:grid-cols-2 gap-6">
              <Card><CardContent className="p-6"><Skeleton className="h-64 w-full" /></CardContent></Card>
              <Card><CardContent className="p-6"><Skeleton className="h-64 w-full" /></CardContent></Card>
            </div>
          ) : (
            <>
              <div className="grid lg:grid-cols-2 gap-6">
                <ReadinessDistributionChart data={analytics?.distribution || []} />
                <CompletionFunnelChart data={analytics?.funnel || []} />
              </div>
              <Card>
                <CardHeader>
                  <CardTitle>Diagnostic Performance Summary</CardTitle>
                  <CardDescription>
                    Key metrics from the diagnostic assessment pipeline
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid md:grid-cols-3 gap-6">
                    <div className="text-center p-4 rounded-lg bg-muted/50">
                      <p className="text-3xl font-bold">{analytics?.metrics.totalDiagnostics || 0}</p>
                      <p className="text-sm text-muted-foreground mt-1">Total Diagnostics</p>
                    </div>
                    <div className="text-center p-4 rounded-lg bg-muted/50">
                      <p className="text-3xl font-bold">{analytics?.metrics.highConfidenceRate || 0}%</p>
                      <p className="text-sm text-muted-foreground mt-1">High Confidence Scores</p>
                      <p className="text-xs text-emerald-600 mt-2">Target: 80%</p>
                    </div>
                    <div className="text-center p-4 rounded-lg bg-muted/50">
                      <p className="text-3xl font-bold">{analytics?.metrics.avgComposite || 0}</p>
                      <p className="text-sm text-muted-foreground mt-1">Avg. Composite Score</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </>
          )}
        </TabsContent>

        <TabsContent value="cohorts" className="space-y-6">
          {isLoading ? (
            <Card><CardContent className="p-6"><Skeleton className="h-64 w-full" /></CardContent></Card>
          ) : (
            <>
              <CohortBreakdownChart data={analytics?.cohortBreakdown || []} />
              <Card>
                <CardHeader>
                  <CardTitle>Cohort Distribution</CardTitle>
                  <CardDescription>
                    Students grouped by intervention type
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {(analytics?.cohortBreakdown || []).map((cohort) => {
                      const total = (analytics?.cohortBreakdown || []).reduce((sum, c) => sum + c.count, 0);
                      const rate = total > 0 ? Math.round((cohort.count / total) * 100) : 0;
                      return (
                        <div key={cohort.type} className="flex items-center gap-4">
                          <span className="w-32 text-sm font-medium">{cohort.type}</span>
                          <div className="flex-1 h-4 bg-muted rounded-full overflow-hidden">
                            <div 
                              className="h-full bg-primary transition-all"
                              style={{ width: `${rate}%` }}
                            />
                          </div>
                          <span className="w-16 text-sm text-right">{cohort.count} ({rate}%)</span>
                        </div>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>
            </>
          )}
        </TabsContent>

        <TabsContent value="experiment" className="space-y-6">
          <Card className="border-primary/20 bg-primary/5">
            <CardHeader>
              <CardTitle>Pilot RCT Framework</CardTitle>
              <CardDescription>
                Randomized controlled trial comparing ARDRA treatment vs standard onboarding
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-2 gap-8">
                <div>
                  <h4 className="font-medium mb-4">Primary Outcome: Pre-Attrition</h4>
                  <div className="space-y-3">
                    <div className="flex justify-between p-3 rounded-lg bg-background">
                      <span>Treatment Group (ARDRA)</span>
                      <span className="font-bold text-emerald-600">Target: 8-10%</span>
                    </div>
                    <div className="flex justify-between p-3 rounded-lg bg-background">
                      <span>Control Group (Standard)</span>
                      <span className="font-bold text-muted-foreground">Baseline: 24%</span>
                    </div>
                    <div className="flex justify-between p-3 rounded-lg bg-primary/10 border border-primary/20">
                      <span className="font-medium">Target Reduction</span>
                      <span className="font-bold text-primary">-60%</span>
                    </div>
                  </div>
                </div>
                <div>
                  <h4 className="font-medium mb-4">Secondary Outcome: Readiness</h4>
                  <div className="space-y-3">
                    <div className="flex justify-between p-3 rounded-lg bg-background">
                      <span>Current Avg. Composite</span>
                      <span className="font-bold">{analytics?.metrics.avgComposite || 0}%</span>
                    </div>
                    <div className="flex justify-between p-3 rounded-lg bg-background">
                      <span>Target Improvement</span>
                      <span className="font-bold">+10-15 pts</span>
                    </div>
                    <div className="flex justify-between p-3 rounded-lg bg-primary/10 border border-primary/20">
                      <span className="font-medium">Target Effect Size</span>
                      <span className="font-bold text-primary">0.25+ SD</span>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Current Metrics</CardTitle>
              <CardDescription>
                Live data from the ARDRA system
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-3 gap-6 text-sm">
                <div className="p-4 rounded-lg bg-muted/50">
                  <p className="text-muted-foreground mb-1">Sample Size</p>
                  <p className="font-bold text-lg">N = {analytics?.metrics.totalDiagnostics || 0}</p>
                  <p className="text-xs text-muted-foreground">Total assessments</p>
                </div>
                <div className="p-4 rounded-lg bg-muted/50">
                  <p className="text-muted-foreground mb-1">Completion Rate</p>
                  <p className="font-bold text-lg">{completionRate}%</p>
                  <p className="text-xs text-muted-foreground">Target: 80%</p>
                </div>
                <div className="p-4 rounded-lg bg-muted/50">
                  <p className="text-muted-foreground mb-1">Active Cohorts</p>
                  <p className="font-bold text-lg">{analytics?.metrics.activeCohorts || 0}</p>
                  <p className="text-xs text-muted-foreground">Of {analytics?.metrics.totalCohorts || 0} total</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

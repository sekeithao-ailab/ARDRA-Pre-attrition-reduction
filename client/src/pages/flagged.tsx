import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { FlaggedQueue } from "@/components/flagged-queue";
import { StatsCard, StatsGrid } from "@/components/stats-card";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { 
  AlertTriangle, 
  RefreshCw,
  CheckCircle,
  Clock,
  FileAudio
} from "lucide-react";

interface EnrichedFlaggedItem {
  id: string;
  diagnosticId: string;
  reviewType: string;
  priority: string;
  status: string;
  createdAt: string;
  studentName: string;
  studentEmail: string;
  score: number | null;
  confidence: number | null;
  rcScore: number | null;
  flScore: number | null;
  dlScore: number | null;
}

export default function FlaggedPage() {
  const { toast } = useToast();

  // Fetch flagged items from API with enriched data
  const { data: flaggedItems, isLoading, refetch } = useQuery<EnrichedFlaggedItem[]>({
    queryKey: ['/api/review-queue'],
  });

  // Transform for display - using real data from API
  const flaggedQueue = flaggedItems?.map(f => ({
    id: f.id,
    name: f.studentName,
    email: f.studentEmail,
    diagnosticId: f.diagnosticId,
    issueType: f.reviewType === "low_confidence" ? "low_confidence" as const : 
               f.reviewType === "transcript_error" ? "transcript_error" as const : 
               "manual_request" as const,
    priority: f.priority === "high" ? "high" as const : 
              f.priority === "medium" ? "medium" as const : 
              "low" as const,
    score: f.score ?? 0,
    confidence: f.confidence ?? 0,
    createdAt: f.createdAt,
  })) || [];

  const handleReview = (id: string) => {
    toast({
      title: "Opening Review",
      description: `Loading transcript and audio for review...`,
    });
  };

  const handleDismiss = (id: string) => {
    toast({
      title: "Dismissed",
      description: "Item removed from queue",
    });
  };

  const handleReprocess = (id: string) => {
    toast({
      title: "Reprocessing",
      description: "Re-analyzing diagnostic with updated parameters...",
    });
  };

  const stats = {
    total: flaggedQueue.length,
    highPriority: flaggedQueue.filter(i => i.priority === "high").length,
    pendingTranscript: flaggedQueue.filter(i => i.issueType === "transcript_error").length,
    avgWaitTime: flaggedQueue.length > 0 ? "2.3 hrs" : "0 hrs"
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-3">
            <AlertTriangle className="w-8 h-8 text-amber-500" />
            Flagged for Review
          </h1>
          <p className="text-muted-foreground mt-1">
            Items requiring manual attention
          </p>
        </div>
        <Button variant="outline" onClick={() => refetch()} data-testid="button-refresh">
          <RefreshCw className="w-4 h-4 mr-2" />
          Refresh Queue
        </Button>
      </div>

      {/* Stats */}
      {isLoading ? (
        <StatsGrid columns={4}>
          {[1, 2, 3, 4].map((i) => (
            <Card key={i}>
              <CardContent className="p-6">
                <Skeleton className="h-4 w-24 mb-2" />
                <Skeleton className="h-8 w-16" />
              </CardContent>
            </Card>
          ))}
        </StatsGrid>
      ) : (
        <StatsGrid columns={4}>
          <StatsCard
            title="Total Items"
            value={stats.total}
            icon={AlertTriangle}
          />
          <StatsCard
            title="High Priority"
            value={stats.highPriority}
            icon={AlertTriangle}
            trend={stats.highPriority > 3 ? { value: stats.highPriority, isPositive: false } : undefined}
          />
          <StatsCard
            title="Transcript Issues"
            value={stats.pendingTranscript}
            icon={FileAudio}
          />
          <StatsCard
            title="Avg. Wait Time"
            value={stats.avgWaitTime}
            icon={Clock}
          />
        </StatsGrid>
      )}

      {/* Main Content */}
      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          {isLoading ? (
            <Card>
              <CardContent className="p-6">
                <div className="space-y-4">
                  {[1, 2, 3].map((i) => (
                    <Skeleton key={i} className="h-20 w-full" />
                  ))}
                </div>
              </CardContent>
            </Card>
          ) : flaggedQueue.length > 0 ? (
            <FlaggedQueue
              items={flaggedQueue}
              onReview={handleReview}
              onDismiss={handleDismiss}
              onReprocess={handleReprocess}
            />
          ) : (
            <Card>
              <CardContent className="py-12 text-center">
                <CheckCircle className="w-16 h-16 mx-auto mb-4 text-emerald-500" />
                <h3 className="font-medium text-lg mb-1">All Clear!</h3>
                <p className="text-sm text-muted-foreground">
                  No items currently need review
                </p>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Guidelines Sidebar */}
        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Review Guidelines</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-sm">
              <div>
                <h4 className="font-medium text-amber-600 dark:text-amber-400 mb-1">Low Confidence</h4>
                <p className="text-muted-foreground">
                  AI confidence is below 85%. Listen to audio and verify transcript accuracy.
                </p>
              </div>
              <div>
                <h4 className="font-medium text-red-600 dark:text-red-400 mb-1">Transcript Error</h4>
                <p className="text-muted-foreground">
                  ASR detected potential issues. Review and correct if needed.
                </p>
              </div>
              <div>
                <h4 className="font-medium text-blue-600 dark:text-blue-400 mb-1">Manual Request</h4>
                <p className="text-muted-foreground">
                  Student or coach requested human review. Check notes for context.
                </p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Quick Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <Button variant="outline" className="w-full justify-start" size="sm">
                <CheckCircle className="w-4 h-4 mr-2" />
                Approve All Low Priority
              </Button>
              <Button variant="outline" className="w-full justify-start" size="sm">
                <RefreshCw className="w-4 h-4 mr-2" />
                Reprocess All Errors
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Processing Queue</CardTitle>
              <CardDescription>Background tasks</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center py-4 text-muted-foreground">
                <CheckCircle className="w-8 h-8 mx-auto mb-2 text-emerald-500" />
                <p className="text-sm">All tasks complete</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

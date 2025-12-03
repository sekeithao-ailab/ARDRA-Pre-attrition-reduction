import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { StatsCard, StatsGrid } from "@/components/stats-card";
import { StudentRosterTable } from "@/components/student-roster-table";
import { CohortCard } from "@/components/cohort-card";
import { FlaggedQueue } from "@/components/flagged-queue";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { 
  Users, 
  GraduationCap, 
  AlertTriangle, 
  TrendingUp,
  Calendar,
  RefreshCw
} from "lucide-react";

interface DashboardStats {
  totalStudents: number;
  avgReadiness: number;
  activeCohorts: number;
  flaggedStudents: number;
  trends: {
    students: number;
    readiness: number;
    cohorts: number;
    flagged: number;
  };
}

interface EnrichedStudent {
  id: string;
  studentId: string;
  name: string;
  email: string;
  program?: string;
  eslFlag?: boolean;
  rcScore: number | null;
  flScore: number | null;
  dlScore: number | null;
  composite: number | null;
  confidence: number | null;
  cohortType: string | null;
  diagnosticStatus: string;
}

interface EnrichedCohort {
  id: string;
  cohortId: string;
  cohortType: string;
  status: string;
  coachName: string;
  coachEmail: string | null;
  meetingTime?: string;
  meetingLink?: string;
  students: { id: string; studentId: string; name: string; email: string }[];
}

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
}

export default function DashboardPage() {
  const { toast } = useToast();

  // Fetch dashboard stats from API
  const { data: stats, isLoading: statsLoading, refetch: refetchStats } = useQuery<DashboardStats>({
    queryKey: ['/api/dashboard/stats'],
  });

  // Fetch students from API
  const { data: students, isLoading: studentsLoading } = useQuery<EnrichedStudent[]>({
    queryKey: ['/api/students'],
  });

  // Fetch cohorts from API
  const { data: cohorts, isLoading: cohortsLoading } = useQuery<EnrichedCohort[]>({
    queryKey: ['/api/cohorts'],
  });

  // Fetch flagged items from API
  const { data: flaggedItems, isLoading: flaggedLoading } = useQuery<EnrichedFlaggedItem[]>({
    queryKey: ['/api/review-queue'],
  });

  // Transform students for roster table - using real data from API
  const rosterStudents = students?.map(s => ({
    id: s.id,
    studentId: s.studentId,
    name: s.name,
    email: s.email,
    program: s.program || "General",
    rcScore: s.rcScore ?? 0,
    flScore: s.flScore ?? 0,
    dlScore: s.dlScore ?? 0,
    composite: s.composite ?? 0,
    confidence: s.confidence ?? 0,
    cohortType: (s.cohortType || "pending") as any,
    status: (s.diagnosticStatus === "completed" ? "completed" : 
             s.diagnosticStatus === "pending_review" ? "at_risk" : 
             s.composite ? "in_progress" : "pending") as any,
    eslFlag: s.eslFlag || false,
  })) || [];

  // Transform cohorts for cards - using real data from API
  const cohortCards = cohorts?.filter(c => c.status === "scheduled" || c.status === "filled").slice(0, 4).map(c => ({
    cohortId: c.cohortId,
    cohortType: c.cohortType as any,
    status: (c.status === "scheduled" ? "scheduled" : c.status === "filled" ? "filled" : "complete") as "scheduled" | "filled" | "complete",
    students: c.students.map(s => ({ id: s.id, name: s.name, composite: 0 })),
    coachName: c.coachName,
    meetingTime: c.meetingTime ? new Date(c.meetingTime) : new Date(Date.now() + 86400000),
    meetingLink: c.meetingLink || undefined,
    agenda: [
      { time: "0-5 min", activity: "Welcome", description: "Brief introductions" },
      { time: "5-25 min", activity: "Core Practice", description: "Main session activity" },
      { time: "25-30 min", activity: "Wrap-up", description: "Q&A and next steps" },
    ]
  })) || [];

  // Transform flagged items for queue - using real data from API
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

  const handleRefresh = () => {
    refetchStats();
    toast({
      title: "Refreshing",
      description: "Updating dashboard data...",
    });
  };

  const handleViewDetails = (studentId: string) => {
    toast({
      title: "View Details",
      description: `Opening details for student ${studentId}`,
    });
  };

  const handleSendMessage = (studentId: string) => {
    toast({
      title: "Send Message",
      description: `Opening message composer for student ${studentId}`,
    });
  };

  const handleSchedule1on1 = (studentId: string) => {
    toast({
      title: "Schedule 1:1",
      description: `Opening scheduler for student ${studentId}`,
    });
  };

  const handleStartSession = () => {
    toast({
      title: "Starting Session",
      description: "Opening Zoom meeting...",
    });
  };

  const handleReview = (id: string) => {
    toast({
      title: "Opening Review",
      description: `Reviewing flagged item ${id}`,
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
      description: "Re-analyzing diagnostic...",
    });
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Dashboard</h1>
          <p className="text-muted-foreground mt-1">
            Welcome back! Here's an overview of your cohorts.
          </p>
        </div>
        <Button onClick={handleRefresh} variant="outline" data-testid="button-refresh">
          <RefreshCw className="w-4 h-4 mr-2" />
          Refresh
        </Button>
      </div>

      {/* Stats Grid */}
      {statsLoading ? (
        <StatsGrid>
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
        <StatsGrid>
          <StatsCard
            title="Total Students"
            value={stats?.totalStudents || 0}
            icon={GraduationCap}
            trend={{ value: stats?.trends?.students || 0, label: "from last week" }}
          />
          <StatsCard
            title="Avg. Readiness"
            value={`${stats?.avgReadiness || 0}%`}
            icon={TrendingUp}
            trend={{ value: stats?.trends?.readiness || 0, isPositive: true, label: "from last cohort" }}
          />
          <StatsCard
            title="Active Cohorts"
            value={stats?.activeCohorts || 0}
            icon={Users}
            trend={{ value: stats?.trends?.cohorts || 0, label: "new this week" }}
          />
          <StatsCard
            title="Flagged for Review"
            value={stats?.flaggedStudents || 0}
            icon={AlertTriangle}
            trend={{ value: stats?.trends?.flagged || 0, isPositive: true, label: "vs last week" }}
          />
        </StatsGrid>
      )}

      {/* Two Column Layout */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Upcoming Cohorts */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold flex items-center gap-2">
              <Calendar className="w-5 h-5" />
              Upcoming Sessions
            </h2>
            <Button variant="ghost" size="sm">View All</Button>
          </div>
          {cohortsLoading ? (
            <div className="grid md:grid-cols-2 gap-4">
              {[1, 2].map((i) => (
                <Card key={i}>
                  <CardContent className="p-6">
                    <Skeleton className="h-6 w-32 mb-4" />
                    <Skeleton className="h-4 w-full mb-2" />
                    <Skeleton className="h-4 w-3/4" />
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : cohortCards.length > 0 ? (
            <div className="grid md:grid-cols-2 gap-4">
              {cohortCards.map((cohort) => (
                <CohortCard
                  key={cohort.cohortId}
                  {...cohort}
                  onStartSession={handleStartSession}
                  onEditCohort={() => {}}
                  onSendReminder={() => {}}
                />
              ))}
            </div>
          ) : (
            <Card>
              <CardContent className="py-8 text-center text-muted-foreground">
                <Calendar className="w-12 h-12 mx-auto mb-3 opacity-30" />
                <p>No upcoming sessions scheduled</p>
                <p className="text-sm mt-1">Cohorts will appear here after students complete assessments</p>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Flagged Queue */}
        <div className="space-y-4">
          <h2 className="text-xl font-semibold flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-amber-500" />
            Needs Attention
          </h2>
          {flaggedLoading ? (
            <Card>
              <CardContent className="p-4">
                <Skeleton className="h-16 w-full" />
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
              <CardContent className="py-8 text-center text-muted-foreground">
                <AlertTriangle className="w-12 h-12 mx-auto mb-3 opacity-30" />
                <p>No items need attention</p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      {/* Student Roster */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Student Roster</CardTitle>
              <CardDescription>
                {studentsLoading 
                  ? "Loading students..." 
                  : `${rosterStudents.length} students enrolled`
                }
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {studentsLoading ? (
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-16 w-full" />
              ))}
            </div>
          ) : rosterStudents.length > 0 ? (
            <StudentRosterTable
              students={rosterStudents}
              onViewDetails={handleViewDetails}
              onSendMessage={handleSendMessage}
              onSchedule1on1={handleSchedule1on1}
            />
          ) : (
            <div className="py-8 text-center text-muted-foreground">
              <GraduationCap className="w-12 h-12 mx-auto mb-3 opacity-30" />
              <p>No students enrolled yet</p>
              <p className="text-sm mt-1">Students will appear here after completing assessments</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

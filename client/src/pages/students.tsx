import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { StudentRosterTable } from "@/components/student-roster-table";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { 
  GraduationCap, 
  Download,
  Upload,
  RefreshCw
} from "lucide-react";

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

export default function StudentsPage() {
  const { toast } = useToast();

  // Fetch students from API with enriched data
  const { data: students, isLoading, refetch } = useQuery<EnrichedStudent[]>({
    queryKey: ['/api/students'],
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

  const handleViewDetails = (studentId: string) => {
    toast({
      title: "View Details",
      description: `Opening profile for student ${studentId}`,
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

  const handleExport = () => {
    toast({
      title: "Export Started",
      description: "Preparing CSV export of student data...",
    });
  };

  const handleImport = () => {
    toast({
      title: "Import",
      description: "Upload a CSV file to import students",
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-3">
            <GraduationCap className="w-8 h-8 text-primary" />
            Students
          </h1>
          <p className="text-muted-foreground mt-1">
            View and manage all enrolled students
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => refetch()} data-testid="button-refresh">
            <RefreshCw className="w-4 h-4 mr-2" />
            Refresh
          </Button>
          <Button variant="outline" onClick={handleExport} data-testid="button-export">
            <Download className="w-4 h-4 mr-2" />
            Export
          </Button>
          <Button onClick={handleImport} data-testid="button-import">
            <Upload className="w-4 h-4 mr-2" />
            Import
          </Button>
        </div>
      </div>

      {/* Main Content */}
      <Card>
        <CardHeader>
          <CardTitle>Student Roster</CardTitle>
          <CardDescription>
            {isLoading ? "Loading..." : `${rosterStudents.length} students enrolled`}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-4">
              {[1, 2, 3, 4, 5].map((i) => (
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
            <div className="py-12 text-center text-muted-foreground">
              <GraduationCap className="w-16 h-16 mx-auto mb-4 opacity-30" />
              <h3 className="font-medium text-lg mb-1">No students enrolled yet</h3>
              <p className="text-sm">Students will appear here after completing their diagnostic assessments</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

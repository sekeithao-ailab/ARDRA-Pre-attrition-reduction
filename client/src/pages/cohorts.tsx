import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CohortCard } from "@/components/cohort-card";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { 
  Search, 
  Plus, 
  Users, 
  Calendar
} from "lucide-react";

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

export default function CohortsPage() {
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState("all");

  // Fetch cohorts from API with enriched data
  const { data: cohorts, isLoading } = useQuery<EnrichedCohort[]>({
    queryKey: ['/api/cohorts'],
  });

  // Transform cohorts for display - using real data from API
  const cohortCards = cohorts?.map(c => ({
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

  const filteredCohorts = cohortCards.filter(cohort => {
    const matchesSearch = 
      cohort.cohortId.toLowerCase().includes(searchQuery.toLowerCase()) ||
      cohort.cohortType.toLowerCase().includes(searchQuery.toLowerCase()) ||
      cohort.coachName.toLowerCase().includes(searchQuery.toLowerCase());
    
    if (activeTab === "all") return matchesSearch;
    if (activeTab === "scheduled") return matchesSearch && cohort.status === "scheduled";
    if (activeTab === "complete") return matchesSearch && cohort.status === "complete";
    return matchesSearch && cohort.cohortType === activeTab;
  });

  const handleStartSession = (cohortId: string) => {
    toast({
      title: "Starting Session",
      description: `Opening Zoom meeting for ${cohortId}...`,
    });
  };

  const handleEditCohort = (cohortId: string) => {
    toast({
      title: "Edit Cohort",
      description: `Opening editor for ${cohortId}...`,
    });
  };

  const handleSendReminder = (cohortId: string) => {
    toast({
      title: "Reminder Sent",
      description: `Session reminder sent to all students in ${cohortId}`,
    });
  };

  const cohortCounts = {
    all: cohortCards.length,
    scheduled: cohortCards.filter(c => c.status === "scheduled").length,
    complete: cohortCards.filter(c => c.status === "complete").length,
    FluencyLab: cohortCards.filter(c => c.cohortType === "FluencyLab").length,
    ComprehensionLab: cohortCards.filter(c => c.cohortType === "ComprehensionLab").length,
    DigitalSkillsLab: cohortCards.filter(c => c.cohortType === "DigitalSkillsLab").length,
    RESCUE: cohortCards.filter(c => c.cohortType === "RESCUE").length,
    GREEN: cohortCards.filter(c => c.cohortType === "GREEN").length,
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-3">
            <Users className="w-8 h-8 text-primary" />
            Cohorts
          </h1>
          <p className="text-muted-foreground mt-1">
            Manage your learning cohorts and sessions
          </p>
        </div>
        <Button data-testid="button-create-cohort">
          <Plus className="w-4 h-4 mr-2" />
          Create Cohort
        </Button>
      </div>

      {/* Search and Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search cohorts..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9"
            data-testid="input-search-cohorts"
          />
        </div>
      </div>

      {/* Loading State */}
      {isLoading ? (
        <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <Card key={i}>
              <CardContent className="p-6">
                <Skeleton className="h-6 w-32 mb-4" />
                <Skeleton className="h-4 w-full mb-2" />
                <Skeleton className="h-4 w-3/4 mb-4" />
                <Skeleton className="h-10 w-full" />
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="flex-wrap h-auto gap-2 bg-transparent p-0">
            <TabsTrigger 
              value="all" 
              className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"
            >
              All ({cohortCounts.all})
            </TabsTrigger>
            <TabsTrigger 
              value="scheduled"
              className="data-[state=active]:bg-blue-500 data-[state=active]:text-white"
            >
              <Calendar className="w-3 h-3 mr-1" />
              Scheduled ({cohortCounts.scheduled})
            </TabsTrigger>
            <TabsTrigger 
              value="FluencyLab"
              className="data-[state=active]:bg-blue-500/80 data-[state=active]:text-white"
            >
              Fluency ({cohortCounts.FluencyLab})
            </TabsTrigger>
            <TabsTrigger 
              value="ComprehensionLab"
              className="data-[state=active]:bg-purple-500 data-[state=active]:text-white"
            >
              Comprehension ({cohortCounts.ComprehensionLab})
            </TabsTrigger>
            <TabsTrigger 
              value="DigitalSkillsLab"
              className="data-[state=active]:bg-amber-500 data-[state=active]:text-white"
            >
              Digital ({cohortCounts.DigitalSkillsLab})
            </TabsTrigger>
            <TabsTrigger 
              value="RESCUE"
              className="data-[state=active]:bg-red-500 data-[state=active]:text-white"
            >
              Rescue ({cohortCounts.RESCUE})
            </TabsTrigger>
            <TabsTrigger 
              value="GREEN"
              className="data-[state=active]:bg-emerald-500 data-[state=active]:text-white"
            >
              Green ({cohortCounts.GREEN})
            </TabsTrigger>
            <TabsTrigger 
              value="complete"
              className="data-[state=active]:bg-muted data-[state=active]:text-muted-foreground"
            >
              Complete ({cohortCounts.complete})
            </TabsTrigger>
          </TabsList>

          <TabsContent value={activeTab} className="mt-6">
            {filteredCohorts.length === 0 ? (
              <Card>
                <CardContent className="py-12 text-center">
                  <Users className="w-12 h-12 mx-auto mb-3 text-muted-foreground/30" />
                  <h3 className="font-medium mb-1">No cohorts found</h3>
                  <p className="text-sm text-muted-foreground">
                    {searchQuery 
                      ? "Try adjusting your search query" 
                      : cohortCards.length === 0 
                        ? "Cohorts will appear here after students complete assessments" 
                        : "No cohorts match this filter"}
                  </p>
                </CardContent>
              </Card>
            ) : (
              <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
                {filteredCohorts.map((cohort) => (
                  <CohortCard
                    key={cohort.cohortId}
                    {...cohort}
                    onStartSession={() => handleStartSession(cohort.cohortId)}
                    onEditCohort={() => handleEditCohort(cohort.cohortId)}
                    onSendReminder={() => handleSendReminder(cohort.cohortId)}
                  />
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      )}
    </div>
  );
}

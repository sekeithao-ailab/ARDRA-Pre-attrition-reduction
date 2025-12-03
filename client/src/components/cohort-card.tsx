import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { ScoreBadge } from "@/components/score-badge";
import { cn } from "@/lib/utils";
import { 
  Users, 
  Video, 
  Clock, 
  Calendar,
  ExternalLink,
  Play,
  Edit,
  Bell
} from "lucide-react";

interface CohortStudent {
  id: string;
  name: string;
  composite: number;
}

interface AgendaItem {
  time: string;
  activity: string;
  description: string;
}

interface CohortCardProps {
  cohortId: string;
  cohortType: string;
  status: "scheduled" | "filled" | "complete" | "canceled";
  students: CohortStudent[];
  coachName: string;
  meetingTime?: Date | string;
  meetingLink?: string;
  agenda?: AgendaItem[];
  onStartSession?: () => void;
  onEditCohort?: () => void;
  onSendReminder?: () => void;
  className?: string;
}

const cohortTypeColors: Record<string, string> = {
  GREEN: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/20",
  RESCUE: "bg-red-500/10 text-red-700 dark:text-red-400 border-red-500/20",
  FluencyLab: "bg-blue-500/10 text-blue-700 dark:text-blue-400 border-blue-500/20",
  ComprehensionLab: "bg-purple-500/10 text-purple-700 dark:text-purple-400 border-purple-500/20",
  DigitalSkillsLab: "bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/20",
};

const statusColors: Record<string, string> = {
  scheduled: "bg-blue-500/10 text-blue-700 dark:text-blue-400",
  filled: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400",
  complete: "bg-muted text-muted-foreground",
  canceled: "bg-red-500/10 text-red-700 dark:text-red-400",
};

export function CohortCard({
  cohortId,
  cohortType,
  status,
  students,
  coachName,
  meetingTime,
  meetingLink,
  agenda,
  onStartSession,
  onEditCohort,
  onSendReminder,
  className
}: CohortCardProps) {
  const formatMeetingTime = (time: Date | string | undefined) => {
    if (!time) return "Not scheduled";
    const date = typeof time === "string" ? new Date(time) : time;
    return date.toLocaleString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit'
    });
  };

  const averageComposite = students.length > 0
    ? Math.round(students.reduce((sum, s) => sum + s.composite, 0) / students.length)
    : 0;

  return (
    <Card className={cn("overflow-hidden", className)} data-testid={`card-cohort-${cohortId}`}>
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2">
            <Badge 
              variant="outline"
              className={cn("font-medium", cohortTypeColors[cohortType])}
            >
              {cohortType}
            </Badge>
            <Badge 
              variant="outline"
              className={cn("text-xs capitalize", statusColors[status])}
            >
              {status}
            </Badge>
          </div>
          <span className="text-xs text-muted-foreground font-mono">{cohortId}</span>
        </div>
        <CardTitle className="text-base mt-2">
          {cohortType} Session
        </CardTitle>
        <CardDescription className="flex items-center gap-4 mt-1">
          <span className="flex items-center gap-1">
            <Users className="w-3.5 h-3.5" />
            {students.length} students
          </span>
          <span className="flex items-center gap-1">
            <Calendar className="w-3.5 h-3.5" />
            {formatMeetingTime(meetingTime)}
          </span>
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Students List */}
        <div>
          <h4 className="text-sm font-medium mb-2">Enrolled Students</h4>
          <div className="flex flex-wrap gap-2">
            {students.map((student) => (
              <div 
                key={student.id}
                className="flex items-center gap-2 px-2 py-1 rounded-md bg-muted/50"
              >
                <Avatar className="h-6 w-6">
                  <AvatarFallback className="text-xs bg-primary/10 text-primary">
                    {student.name.split(' ').map(n => n[0]).join('')}
                  </AvatarFallback>
                </Avatar>
                <span className="text-sm">{student.name}</span>
                <ScoreBadge score={student.composite} size="sm" />
              </div>
            ))}
          </div>
          <div className="flex items-center gap-2 mt-2 text-sm text-muted-foreground">
            <span>Avg. Composite:</span>
            <ScoreBadge score={averageComposite} size="sm" />
          </div>
        </div>

        {/* Meeting Link */}
        {meetingLink && (
          <div className="flex items-center gap-2 p-3 rounded-lg bg-muted/50">
            <Video className="w-4 h-4 text-primary" />
            <a 
              href={meetingLink}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm text-primary hover:underline flex items-center gap-1"
            >
              Join Zoom Meeting
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        )}

        {/* AI-Generated Agenda */}
        {agenda && agenda.length > 0 && (
          <div>
            <h4 className="text-sm font-medium mb-2 flex items-center gap-2">
              <Clock className="w-4 h-4" />
              Suggested Agenda
            </h4>
            <div className="space-y-2">
              {agenda.map((item, index) => (
                <div 
                  key={index}
                  className="flex gap-3 text-sm p-2 rounded hover:bg-muted/50 transition-colors"
                >
                  <span className="font-mono text-xs text-muted-foreground w-16 shrink-0">
                    {item.time}
                  </span>
                  <div>
                    <p className="font-medium">{item.activity}</p>
                    <p className="text-xs text-muted-foreground">{item.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </CardContent>

      <CardFooter className="flex gap-2 pt-4 border-t">
        {status === "scheduled" && onStartSession && (
          <Button 
            onClick={onStartSession} 
            className="flex-1"
            data-testid="button-start-session"
          >
            <Play className="w-4 h-4 mr-2" />
            Start Session
          </Button>
        )}
        {onEditCohort && (
          <Button 
            variant="outline" 
            onClick={onEditCohort}
            data-testid="button-edit-cohort"
          >
            <Edit className="w-4 h-4" />
          </Button>
        )}
        {status === "scheduled" && onSendReminder && (
          <Button 
            variant="outline" 
            onClick={onSendReminder}
            data-testid="button-send-reminder"
          >
            <Bell className="w-4 h-4" />
          </Button>
        )}
      </CardFooter>
    </Card>
  );
}

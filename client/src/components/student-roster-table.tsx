import { useState, useMemo } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { ScoreBadge } from "@/components/score-badge";
import { cn } from "@/lib/utils";
import { 
  Search, 
  MoreHorizontal, 
  Mail, 
  Calendar, 
  Eye,
  ArrowUpDown,
  AlertTriangle,
  Filter
} from "lucide-react";

interface StudentData {
  id: string;
  studentId: string;
  name: string;
  email: string;
  program: string;
  rcScore: number;
  flScore: number;
  dlScore: number;
  composite: number;
  confidence: number;
  cohortType: string;
  status: string;
  eslFlag: boolean;
}

interface StudentRosterTableProps {
  students: StudentData[];
  onViewDetails?: (studentId: string) => void;
  onSendMessage?: (studentId: string) => void;
  onSchedule1on1?: (studentId: string) => void;
  className?: string;
}

type SortField = "name" | "composite" | "rcScore" | "flScore" | "dlScore" | "status";
type SortDirection = "asc" | "desc";

export function StudentRosterTable({
  students,
  onViewDetails,
  onSendMessage,
  onSchedule1on1,
  className
}: StudentRosterTableProps) {
  const [search, setSearch] = useState("");
  const [cohortFilter, setCohortFilter] = useState<string>("all");
  const [riskFilter, setRiskFilter] = useState<string>("all");
  const [sortField, setSortField] = useState<SortField>("composite");
  const [sortDirection, setSortDirection] = useState<SortDirection>("asc");

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortDirection("asc");
    }
  };

  const getRiskLevel = (composite: number) => {
    if (composite >= 85) return "low";
    if (composite >= 65) return "medium";
    return "high";
  };

  const filteredAndSortedStudents = useMemo(() => {
    let result = [...students];

    // Search filter
    if (search) {
      const searchLower = search.toLowerCase();
      result = result.filter(s => 
        s.name.toLowerCase().includes(searchLower) ||
        s.email.toLowerCase().includes(searchLower) ||
        s.studentId.toLowerCase().includes(searchLower)
      );
    }

    // Cohort filter
    if (cohortFilter !== "all") {
      result = result.filter(s => s.cohortType === cohortFilter);
    }

    // Risk filter
    if (riskFilter !== "all") {
      result = result.filter(s => getRiskLevel(s.composite) === riskFilter);
    }

    // Sort
    result.sort((a, b) => {
      let comparison = 0;
      switch (sortField) {
        case "name":
          comparison = a.name.localeCompare(b.name);
          break;
        case "composite":
          comparison = a.composite - b.composite;
          break;
        case "rcScore":
          comparison = a.rcScore - b.rcScore;
          break;
        case "flScore":
          comparison = a.flScore - b.flScore;
          break;
        case "dlScore":
          comparison = a.dlScore - b.dlScore;
          break;
        case "status":
          comparison = a.status.localeCompare(b.status);
          break;
      }
      return sortDirection === "asc" ? comparison : -comparison;
    });

    return result;
  }, [students, search, cohortFilter, riskFilter, sortField, sortDirection]);

  const cohortTypes = [...new Set(students.map(s => s.cohortType))];

  const getStatusBadge = (status: string) => {
    const variants: Record<string, "default" | "secondary" | "outline" | "destructive"> = {
      "completed": "default",
      "in_progress": "secondary",
      "pending": "outline",
      "at_risk": "destructive"
    };
    return variants[status] || "outline";
  };

  return (
    <div className={cn("space-y-4", className)}>
      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search students..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
            data-testid="input-search-students"
          />
        </div>
        <div className="flex gap-2">
          <Select value={cohortFilter} onValueChange={setCohortFilter}>
            <SelectTrigger className="w-[150px]" data-testid="select-cohort-filter">
              <Filter className="w-4 h-4 mr-2" />
              <SelectValue placeholder="Cohort" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Cohorts</SelectItem>
              {cohortTypes.map(type => (
                <SelectItem key={type} value={type}>{type}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={riskFilter} onValueChange={setRiskFilter}>
            <SelectTrigger className="w-[140px]" data-testid="select-risk-filter">
              <AlertTriangle className="w-4 h-4 mr-2" />
              <SelectValue placeholder="Risk" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Risk</SelectItem>
              <SelectItem value="high">High Risk</SelectItem>
              <SelectItem value="medium">Medium</SelectItem>
              <SelectItem value="low">Low Risk</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Table */}
      <div className="rounded-lg border overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[250px]">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleSort("name")}
                  className="gap-1 font-medium"
                >
                  Student
                  <ArrowUpDown className="w-3 h-3" />
                </Button>
              </TableHead>
              <TableHead>Program</TableHead>
              <TableHead className="text-center">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleSort("rcScore")}
                  className="gap-1 font-medium"
                >
                  RC
                  <ArrowUpDown className="w-3 h-3" />
                </Button>
              </TableHead>
              <TableHead className="text-center">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleSort("flScore")}
                  className="gap-1 font-medium"
                >
                  FL
                  <ArrowUpDown className="w-3 h-3" />
                </Button>
              </TableHead>
              <TableHead className="text-center">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleSort("dlScore")}
                  className="gap-1 font-medium"
                >
                  DL
                  <ArrowUpDown className="w-3 h-3" />
                </Button>
              </TableHead>
              <TableHead className="text-center">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleSort("composite")}
                  className="gap-1 font-medium"
                >
                  Composite
                  <ArrowUpDown className="w-3 h-3" />
                </Button>
              </TableHead>
              <TableHead>Cohort</TableHead>
              <TableHead className="text-center">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleSort("status")}
                  className="gap-1 font-medium"
                >
                  Status
                  <ArrowUpDown className="w-3 h-3" />
                </Button>
              </TableHead>
              <TableHead className="w-[50px]"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredAndSortedStudents.length === 0 ? (
              <TableRow>
                <TableCell colSpan={9} className="text-center py-8 text-muted-foreground">
                  No students found matching your filters
                </TableCell>
              </TableRow>
            ) : (
              filteredAndSortedStudents.map((student) => (
                <TableRow 
                  key={student.id}
                  className="hover-elevate"
                  data-testid={`row-student-${student.id}`}
                >
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <Avatar className="h-8 w-8">
                        <AvatarFallback className="text-xs bg-primary/10 text-primary">
                          {student.name.split(' ').map(n => n[0]).join('')}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="font-medium text-sm">{student.name}</p>
                        <p className="text-xs text-muted-foreground">{student.email}</p>
                      </div>
                      {student.eslFlag && (
                        <Badge variant="outline" className="text-xs">ESL</Badge>
                      )}
                    </div>
                  </TableCell>
                  <TableCell className="text-sm">{student.program}</TableCell>
                  <TableCell className="text-center">
                    <ScoreBadge score={student.rcScore} size="sm" />
                  </TableCell>
                  <TableCell className="text-center">
                    <ScoreBadge score={student.flScore} size="sm" />
                  </TableCell>
                  <TableCell className="text-center">
                    <ScoreBadge score={student.dlScore} size="sm" />
                  </TableCell>
                  <TableCell className="text-center">
                    <ScoreBadge 
                      score={student.composite} 
                      size="sm" 
                      showConfidence 
                      confidence={student.confidence}
                    />
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline" className="text-xs">
                      {student.cohortType}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-center">
                    <Badge variant={getStatusBadge(student.status)} className="text-xs capitalize">
                      {student.status.replace('_', ' ')}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button 
                          variant="ghost" 
                          size="icon"
                          data-testid={`button-actions-${student.id}`}
                        >
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuLabel>Actions</DropdownMenuLabel>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem onClick={() => onViewDetails?.(student.id)}>
                          <Eye className="w-4 h-4 mr-2" />
                          View Details
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => onSendMessage?.(student.id)}>
                          <Mail className="w-4 h-4 mr-2" />
                          Send Message
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => onSchedule1on1?.(student.id)}>
                          <Calendar className="w-4 h-4 mr-2" />
                          Schedule 1:1
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {/* Summary */}
      <div className="flex items-center justify-between text-sm text-muted-foreground">
        <span>
          Showing {filteredAndSortedStudents.length} of {students.length} students
        </span>
        <span>
          {students.filter(s => s.confidence < 0.85).length} need manual review
        </span>
      </div>
    </div>
  );
}

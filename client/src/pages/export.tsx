import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Download, FileSpreadsheet, Users, BookOpen, ClipboardList, CheckCircle, Loader2 } from "lucide-react";

interface ExportResponse {
  exportDate: string;
  recordCount: number;
  columns: string[];
  data: Record<string, any>[];
}

function ExportCard({ 
  title, 
  description, 
  icon: Icon, 
  endpoint, 
  filename 
}: { 
  title: string; 
  description: string; 
  icon: any; 
  endpoint: string; 
  filename: string;
}) {
  const [isDownloading, setIsDownloading] = useState(false);
  const [downloaded, setDownloaded] = useState(false);

  const { data, isLoading, refetch } = useQuery<ExportResponse>({
    queryKey: [endpoint],
    enabled: false,
  });

  const handlePreview = async () => {
    await refetch();
  };

  const handleDownload = async () => {
    setIsDownloading(true);
    try {
      const response = await fetch(endpoint);
      const exportData = await response.json();
      
      const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${filename}_${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      
      setDownloaded(true);
      setTimeout(() => setDownloaded(false), 3000);
    } catch (error) {
      console.error('Download failed:', error);
    } finally {
      setIsDownloading(false);
    }
  };

  const handleDownloadCSV = async () => {
    setIsDownloading(true);
    try {
      const response = await fetch(endpoint);
      const exportData: ExportResponse = await response.json();
      
      if (exportData.data.length === 0) {
        alert('No data to export');
        return;
      }

      const headers = exportData.columns.join(',');
      const rows = exportData.data.map(row => 
        exportData.columns.map(col => {
          const value = row[col];
          if (value === null || value === undefined) return '';
          const stringValue = String(value);
          if (stringValue.includes(',') || stringValue.includes('"') || stringValue.includes('\n')) {
            return `"${stringValue.replace(/"/g, '""')}"`;
          }
          return stringValue;
        }).join(',')
      );
      
      const csvContent = [headers, ...rows].join('\n');
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${filename}_${new Date().toISOString().split('T')[0]}.csv`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      
      setDownloaded(true);
      setTimeout(() => setDownloaded(false), 3000);
    } catch (error) {
      console.error('Download failed:', error);
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <Card data-testid={`card-export-${filename}`}>
      <CardHeader>
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-primary/10">
              <Icon className="h-5 w-5 text-primary" />
            </div>
            <div>
              <CardTitle className="text-lg">{title}</CardTitle>
              <CardDescription>{description}</CardDescription>
            </div>
          </div>
          {data && (
            <Badge variant="secondary">
              {data.recordCount} records
            </Badge>
          )}
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex flex-wrap gap-2">
          <Button 
            variant="outline" 
            onClick={handlePreview}
            disabled={isLoading}
            data-testid={`button-preview-${filename}`}
          >
            {isLoading ? (
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
            ) : (
              <FileSpreadsheet className="h-4 w-4 mr-2" />
            )}
            Preview Data
          </Button>
          <Button 
            variant="outline"
            onClick={handleDownload}
            disabled={isDownloading}
            data-testid={`button-download-json-${filename}`}
          >
            {downloaded ? (
              <CheckCircle className="h-4 w-4 mr-2 text-green-500" />
            ) : isDownloading ? (
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
            ) : (
              <Download className="h-4 w-4 mr-2" />
            )}
            Download JSON
          </Button>
          <Button 
            onClick={handleDownloadCSV}
            disabled={isDownloading}
            data-testid={`button-download-csv-${filename}`}
          >
            {downloaded ? (
              <CheckCircle className="h-4 w-4 mr-2 text-green-500" />
            ) : isDownloading ? (
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
            ) : (
              <Download className="h-4 w-4 mr-2" />
            )}
            Download CSV
          </Button>
        </div>

        {data && data.data.length > 0 && (
          <div className="border rounded-lg overflow-hidden">
            <ScrollArea className="h-[300px]">
              <div className="min-w-max">
                <Table>
                  <TableHeader>
                    <TableRow>
                      {data.columns.slice(0, 8).map((col) => (
                        <TableHead key={col} className="whitespace-nowrap">
                          {col}
                        </TableHead>
                      ))}
                      {data.columns.length > 8 && (
                        <TableHead className="text-muted-foreground">
                          +{data.columns.length - 8} more columns
                        </TableHead>
                      )}
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {data.data.slice(0, 10).map((row, idx) => (
                      <TableRow key={idx}>
                        {data.columns.slice(0, 8).map((col) => (
                          <TableCell key={col} className="max-w-[200px] truncate">
                            {String(row[col] ?? '')}
                          </TableCell>
                        ))}
                        {data.columns.length > 8 && (
                          <TableCell className="text-muted-foreground">...</TableCell>
                        )}
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </ScrollArea>
            {data.data.length > 10 && (
              <div className="p-2 text-center text-sm text-muted-foreground border-t">
                Showing 10 of {data.data.length} records
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export default function ExportPage() {
  return (
    <div className="container mx-auto py-6 px-4 max-w-6xl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight" data-testid="text-page-title">
          Data Export
        </h1>
        <p className="text-muted-foreground mt-2">
          Export diagnostic data for analysis in spreadsheet applications like Excel or Google Sheets
        </p>
      </div>

      <Tabs defaultValue="diagnostics" className="space-y-6">
        <TabsList data-testid="tabs-export-type">
          <TabsTrigger value="diagnostics" data-testid="tab-diagnostics">
            <ClipboardList className="h-4 w-4 mr-2" />
            Diagnostics
          </TabsTrigger>
          <TabsTrigger value="students" data-testid="tab-students">
            <Users className="h-4 w-4 mr-2" />
            Students
          </TabsTrigger>
          <TabsTrigger value="cohorts" data-testid="tab-cohorts">
            <BookOpen className="h-4 w-4 mr-2" />
            Cohorts
          </TabsTrigger>
        </TabsList>

        <TabsContent value="diagnostics">
          <ExportCard
            title="Diagnostic Results Export"
            description="Complete diagnostic data including student responses, AI scoring, and cohort assignments"
            icon={ClipboardList}
            endpoint="/api/export/diagnostics"
            filename="ardra_diagnostics"
          />
          
          <Card className="mt-4">
            <CardHeader>
              <CardTitle className="text-base">Included Fields</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-sm">
                <div>
                  <h4 className="font-medium mb-2">Student Information</h4>
                  <ul className="text-muted-foreground space-y-1">
                    <li>Student ID, Name, Email</li>
                    <li>Program, Time Zone</li>
                    <li>ESL Flag, LMS ID</li>
                  </ul>
                </div>
                <div>
                  <h4 className="font-medium mb-2">Reading Comprehension</h4>
                  <ul className="text-muted-foreground space-y-1">
                    <li>Student Summary Response</li>
                    <li>Q1-Q3 Answers & Correctness</li>
                    <li>RC Score (0-4 & 0-100)</li>
                    <li>AI Scoring Rationale</li>
                  </ul>
                </div>
                <div>
                  <h4 className="font-medium mb-2">Oral Fluency</h4>
                  <ul className="text-muted-foreground space-y-1">
                    <li>Audio URL & Duration</li>
                    <li>Transcript</li>
                    <li>WPM, Pronunciation, Prosody</li>
                    <li>FL Score (0-100)</li>
                  </ul>
                </div>
                <div>
                  <h4 className="font-medium mb-2">Digital Literacy</h4>
                  <ul className="text-muted-foreground space-y-1">
                    <li>Task 1-3 Completion Status</li>
                    <li>Individual Task Scores</li>
                    <li>DL Score (0-100)</li>
                  </ul>
                </div>
                <div>
                  <h4 className="font-medium mb-2">Composite Scores</h4>
                  <ul className="text-muted-foreground space-y-1">
                    <li>Composite Score (0-100)</li>
                    <li>Confidence Level</li>
                    <li>AI Micro Tips</li>
                  </ul>
                </div>
                <div>
                  <h4 className="font-medium mb-2">Cohort Assignment</h4>
                  <ul className="text-muted-foreground space-y-1">
                    <li>Cohort ID & Type</li>
                    <li>Cohort Status</li>
                    <li>Meeting Time & Link</li>
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="students">
          <ExportCard
            title="Students Summary Export"
            description="Student roster with readiness scores and cohort assignments"
            icon={Users}
            endpoint="/api/export/students"
            filename="ardra_students"
          />
          
          <Card className="mt-4">
            <CardHeader>
              <CardTitle className="text-base">Included Fields</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                <div>
                  <h4 className="font-medium mb-2">Student Profile</h4>
                  <ul className="text-muted-foreground space-y-1">
                    <li>Student ID, Full Name, Email</li>
                    <li>Program, Time Zone</li>
                    <li>ESL Flag, LMS ID</li>
                    <li>Availability, Registration Date</li>
                  </ul>
                </div>
                <div>
                  <h4 className="font-medium mb-2">Readiness Scores</h4>
                  <ul className="text-muted-foreground space-y-1">
                    <li>Reading Comprehension Score</li>
                    <li>Oral Fluency Score</li>
                    <li>Digital Literacy Score</li>
                    <li>Composite Score</li>
                    <li>Confidence Level</li>
                  </ul>
                </div>
                <div>
                  <h4 className="font-medium mb-2">Cohort Assignment</h4>
                  <ul className="text-muted-foreground space-y-1">
                    <li>Cohort Type</li>
                    <li>Cohort ID</li>
                    <li>Cohort Status</li>
                    <li>Meeting Link</li>
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="cohorts">
          <ExportCard
            title="Cohorts Summary Export"
            description="Cohort details including coach assignments and student lists"
            icon={BookOpen}
            endpoint="/api/export/cohorts"
            filename="ardra_cohorts"
          />
          
          <Card className="mt-4">
            <CardHeader>
              <CardTitle className="text-base">Included Fields</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                <div>
                  <h4 className="font-medium mb-2">Cohort Information</h4>
                  <ul className="text-muted-foreground space-y-1">
                    <li>Cohort ID, Type</li>
                    <li>Status, Created Date</li>
                    <li>LMS Group ID</li>
                  </ul>
                </div>
                <div>
                  <h4 className="font-medium mb-2">Coach & Meeting</h4>
                  <ul className="text-muted-foreground space-y-1">
                    <li>Coach ID, Name, Email</li>
                    <li>Meeting Time</li>
                    <li>Meeting Link & ID</li>
                  </ul>
                </div>
                <div>
                  <h4 className="font-medium mb-2">Students</h4>
                  <ul className="text-muted-foreground space-y-1">
                    <li>Student Count</li>
                    <li>Student Names (list)</li>
                    <li>Student Emails (list)</li>
                    <li>Student IDs (list)</li>
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <Card className="mt-6">
        <CardHeader>
          <CardTitle className="text-base">API Endpoints for Programmatic Access</CardTitle>
          <CardDescription>
            Use these endpoints to integrate with external systems
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-2 font-mono text-sm">
            <div className="p-2 bg-muted rounded">
              GET /api/export/diagnostics - Full diagnostic data with responses and scores
            </div>
            <div className="p-2 bg-muted rounded">
              GET /api/export/students - Student roster with readiness scores
            </div>
            <div className="p-2 bg-muted rounded">
              GET /api/export/cohorts - Cohort assignments with student lists
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

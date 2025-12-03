import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  Legend,
  AreaChart,
  Area
} from "recharts";
import { cn } from "@/lib/utils";
import { Download } from "lucide-react";

interface ChartCardProps {
  title: string;
  description?: string;
  onExport?: () => void;
  children: React.ReactNode;
  className?: string;
}

export function ChartCard({ 
  title, 
  description, 
  onExport, 
  children,
  className 
}: ChartCardProps) {
  return (
    <Card className={cn("overflow-hidden", className)}>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <div>
          <CardTitle className="text-base">{title}</CardTitle>
          {description && (
            <CardDescription className="text-xs mt-1">{description}</CardDescription>
          )}
        </div>
        {onExport && (
          <Button variant="ghost" size="icon" onClick={onExport}>
            <Download className="h-4 w-4" />
          </Button>
        )}
      </CardHeader>
      <CardContent className="pt-2">
        {children}
      </CardContent>
    </Card>
  );
}

// Readiness Distribution Histogram
interface ReadinessDistributionProps {
  data: { range: string; count: number }[];
  className?: string;
}

export function ReadinessDistributionChart({ data, className }: ReadinessDistributionProps) {
  return (
    <ChartCard 
      title="Readiness Score Distribution" 
      description="Distribution of composite scores across all students"
      className={className}
    >
      <ResponsiveContainer width="100%" height={250}>
        <BarChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
          <XAxis 
            dataKey="range" 
            tick={{ fontSize: 12 }} 
            className="text-muted-foreground"
          />
          <YAxis tick={{ fontSize: 12 }} className="text-muted-foreground" />
          <Tooltip 
            contentStyle={{ 
              backgroundColor: 'hsl(var(--popover))', 
              border: '1px solid hsl(var(--border))',
              borderRadius: '8px'
            }}
          />
          <Bar 
            dataKey="count" 
            fill="hsl(var(--primary))" 
            radius={[4, 4, 0, 0]}
          />
        </BarChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}

// Completion Funnel Chart
interface FunnelDataPoint {
  stage: string;
  count: number;
  percentage: number;
}

interface CompletionFunnelProps {
  data: FunnelDataPoint[];
  className?: string;
}

export function CompletionFunnelChart({ data, className }: CompletionFunnelProps) {
  return (
    <ChartCard 
      title="Diagnostic Completion Funnel" 
      description="Student progression through assessment stages"
      className={className}
    >
      <div className="space-y-3">
        {data.map((item, index) => (
          <div key={item.stage} className="space-y-1">
            <div className="flex items-center justify-between text-sm">
              <span>{item.stage}</span>
              <span className="text-muted-foreground">
                {item.count} ({item.percentage}%)
              </span>
            </div>
            <div className="h-6 bg-muted rounded-full overflow-hidden">
              <div 
                className="h-full bg-primary transition-all duration-500"
                style={{ width: `${item.percentage}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    </ChartCard>
  );
}

// Cohort Attendance Chart
interface AttendanceDataPoint {
  cohortType: string;
  attended: number;
  missed: number;
}

interface CohortAttendanceProps {
  data: AttendanceDataPoint[];
  className?: string;
}

export function CohortAttendanceChart({ data, className }: CohortAttendanceProps) {
  return (
    <ChartCard 
      title="Cohort Attendance" 
      description="Attendance rates by cohort type"
      className={className}
    >
      <ResponsiveContainer width="100%" height={250}>
        <BarChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
          <XAxis dataKey="cohortType" tick={{ fontSize: 11 }} />
          <YAxis tick={{ fontSize: 12 }} />
          <Tooltip 
            contentStyle={{ 
              backgroundColor: 'hsl(var(--popover))', 
              border: '1px solid hsl(var(--border))',
              borderRadius: '8px'
            }}
          />
          <Legend />
          <Bar 
            dataKey="attended" 
            name="Attended"
            fill="hsl(var(--chart-1))" 
            radius={[4, 4, 0, 0]}
          />
          <Bar 
            dataKey="missed" 
            name="Missed"
            fill="hsl(var(--chart-5))" 
            radius={[4, 4, 0, 0]}
          />
        </BarChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}

// Pre-Attrition Trend Chart
interface TrendDataPoint {
  week: string;
  treatment: number;
  control: number;
}

interface AttritionTrendProps {
  data: TrendDataPoint[];
  className?: string;
}

export function AttritionTrendChart({ data, className }: AttritionTrendProps) {
  return (
    <ChartCard 
      title="Pre-Attrition Trend" 
      description="Comparison of treatment vs control group retention"
      className={className}
    >
      <ResponsiveContainer width="100%" height={250}>
        <LineChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
          <XAxis dataKey="week" tick={{ fontSize: 12 }} />
          <YAxis tick={{ fontSize: 12 }} domain={[0, 100]} />
          <Tooltip 
            contentStyle={{ 
              backgroundColor: 'hsl(var(--popover))', 
              border: '1px solid hsl(var(--border))',
              borderRadius: '8px'
            }}
          />
          <Legend />
          <Line 
            type="monotone" 
            dataKey="treatment" 
            name="Treatment"
            stroke="hsl(var(--chart-1))" 
            strokeWidth={2}
            dot={{ fill: "hsl(var(--chart-1))" }}
          />
          <Line 
            type="monotone" 
            dataKey="control" 
            name="Control"
            stroke="hsl(var(--chart-3))" 
            strokeWidth={2}
            dot={{ fill: "hsl(var(--chart-3))" }}
          />
        </LineChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}

// Cohort Type Breakdown Pie Chart
interface CohortBreakdownDataPoint {
  type: string;
  count: number;
}

interface CohortBreakdownProps {
  data: CohortBreakdownDataPoint[];
  className?: string;
}

const COLORS = [
  'hsl(var(--chart-1))',
  'hsl(var(--chart-2))',
  'hsl(var(--chart-3))',
  'hsl(var(--chart-4))',
  'hsl(var(--chart-5))',
];

export function CohortBreakdownChart({ data, className }: CohortBreakdownProps) {
  return (
    <ChartCard 
      title="Cohort Type Distribution" 
      description="Breakdown of students by cohort assignment"
      className={className}
    >
      <ResponsiveContainer width="100%" height={250}>
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            innerRadius={60}
            outerRadius={80}
            paddingAngle={2}
            dataKey="count"
            nameKey="type"
            label={({ type, percent }) => `${type} ${(percent * 100).toFixed(0)}%`}
            labelLine={false}
          >
            {data.map((_, index) => (
              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
            ))}
          </Pie>
          <Tooltip 
            contentStyle={{ 
              backgroundColor: 'hsl(var(--popover))', 
              border: '1px solid hsl(var(--border))',
              borderRadius: '8px'
            }}
          />
        </PieChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}

// Score Improvement Over Time
interface ImprovementDataPoint {
  date: string;
  rc: number;
  fl: number;
  dl: number;
}

interface ScoreImprovementProps {
  data: ImprovementDataPoint[];
  className?: string;
}

export function ScoreImprovementChart({ data, className }: ScoreImprovementProps) {
  return (
    <ChartCard 
      title="Score Improvement Over Time" 
      description="Average scores across all diagnostic areas"
      className={className}
    >
      <ResponsiveContainer width="100%" height={250}>
        <AreaChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
          <XAxis dataKey="date" tick={{ fontSize: 12 }} />
          <YAxis tick={{ fontSize: 12 }} domain={[0, 100]} />
          <Tooltip 
            contentStyle={{ 
              backgroundColor: 'hsl(var(--popover))', 
              border: '1px solid hsl(var(--border))',
              borderRadius: '8px'
            }}
          />
          <Legend />
          <Area
            type="monotone"
            dataKey="rc"
            name="Reading"
            stroke="hsl(var(--chart-1))"
            fill="hsl(var(--chart-1))"
            fillOpacity={0.2}
          />
          <Area
            type="monotone"
            dataKey="fl"
            name="Fluency"
            stroke="hsl(var(--chart-2))"
            fill="hsl(var(--chart-2))"
            fillOpacity={0.2}
          />
          <Area
            type="monotone"
            dataKey="dl"
            name="Digital"
            stroke="hsl(var(--chart-3))"
            fill="hsl(var(--chart-3))"
            fillOpacity={0.2}
          />
        </AreaChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}

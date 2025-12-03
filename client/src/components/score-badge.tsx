import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { AlertTriangle } from "lucide-react";

interface ScoreBadgeProps {
  score: number;
  label?: string;
  showConfidence?: boolean;
  confidence?: number;
  size?: "sm" | "md" | "lg";
  className?: string;
}

export function ScoreBadge({ 
  score, 
  label, 
  showConfidence = false, 
  confidence = 1,
  size = "md",
  className 
}: ScoreBadgeProps) {
  const getScoreColor = (score: number) => {
    if (score >= 85) return "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-emerald-500/20";
    if (score >= 65) return "bg-amber-500/15 text-amber-700 dark:text-amber-400 border-amber-500/20";
    return "bg-red-500/15 text-red-700 dark:text-red-400 border-red-500/20";
  };

  const getScoreLabel = (score: number) => {
    if (score >= 85) return "Ready";
    if (score >= 65) return "Developing";
    return "Needs Support";
  };

  const sizeClasses = {
    sm: "text-xs px-2 py-0.5",
    md: "text-sm px-2.5 py-1",
    lg: "text-base px-3 py-1.5 font-semibold",
  };

  const lowConfidence = confidence < 0.85;

  return (
    <div className={cn("inline-flex items-center gap-1.5", className)}>
      <Badge 
        variant="outline"
        className={cn(
          getScoreColor(score),
          sizeClasses[size],
          "font-medium border"
        )}
      >
        {label && <span className="mr-1 opacity-70">{label}:</span>}
        <span className="font-bold">{Math.round(score)}</span>
      </Badge>
      {showConfidence && lowConfidence && (
        <AlertTriangle 
          className="w-4 h-4 text-amber-500" 
          data-testid="icon-low-confidence"
        />
      )}
    </div>
  );
}

interface ScoreGaugeProps {
  score: number;
  label: string;
  size?: number;
  strokeWidth?: number;
  className?: string;
}

export function ScoreGauge({ 
  score, 
  label, 
  size = 100, 
  strokeWidth = 8,
  className 
}: ScoreGaugeProps) {
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const offset = circumference - (score / 100) * circumference;

  const getScoreColor = (score: number) => {
    if (score >= 85) return "stroke-emerald-500";
    if (score >= 65) return "stroke-amber-500";
    return "stroke-red-500";
  };

  return (
    <div className={cn("relative inline-flex items-center justify-center", className)}>
      <svg
        width={size}
        height={size}
        className="transform -rotate-90"
      >
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth={strokeWidth}
          className="text-muted/30"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          className={cn("transition-all duration-500 ease-out", getScoreColor(score))}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-2xl font-bold">{Math.round(score)}</span>
        <span className="text-xs text-muted-foreground uppercase tracking-wide">{label}</span>
      </div>
    </div>
  );
}

interface CompositeScoreCardProps {
  rc: number;
  fl: number;
  dl: number;
  composite: number;
  confidence?: number;
  className?: string;
}

export function CompositeScoreCard({ 
  rc, 
  fl, 
  dl, 
  composite,
  confidence = 1,
  className 
}: CompositeScoreCardProps) {
  return (
    <div className={cn("p-6 rounded-lg border bg-card", className)}>
      <div className="flex items-center justify-center mb-6">
        <ScoreGauge score={composite} label="Composite" size={120} strokeWidth={10} />
      </div>
      <div className="grid grid-cols-3 gap-4">
        <div className="text-center">
          <ScoreGauge score={rc} label="RC" size={70} strokeWidth={6} />
          <p className="mt-2 text-xs text-muted-foreground">Reading</p>
        </div>
        <div className="text-center">
          <ScoreGauge score={fl} label="FL" size={70} strokeWidth={6} />
          <p className="mt-2 text-xs text-muted-foreground">Fluency</p>
        </div>
        <div className="text-center">
          <ScoreGauge score={dl} label="DL" size={70} strokeWidth={6} />
          <p className="mt-2 text-xs text-muted-foreground">Digital</p>
        </div>
      </div>
      {confidence < 0.85 && (
        <div className="mt-4 flex items-center justify-center gap-2 text-sm text-amber-600 dark:text-amber-400">
          <AlertTriangle className="w-4 h-4" />
          <span>Low confidence - manual review recommended</span>
        </div>
      )}
    </div>
  );
}

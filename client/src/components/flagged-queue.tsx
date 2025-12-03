import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { 
  AlertTriangle, 
  Clock, 
  Eye, 
  Check, 
  X, 
  MessageSquare,
  FileAudio,
  RefreshCw
} from "lucide-react";

interface FlaggedStudent {
  id: string;
  name: string;
  email: string;
  diagnosticId: string;
  issueType: "low_confidence" | "transcript_error" | "manual_request";
  priority: "high" | "medium" | "low";
  score: number;
  confidence: number;
  createdAt: string;
  notes?: string;
}

interface FlaggedQueueProps {
  items: FlaggedStudent[];
  onReview: (id: string) => void;
  onDismiss: (id: string) => void;
  onReprocess: (id: string) => void;
  className?: string;
}

const issueTypeLabels: Record<string, { label: string; color: string }> = {
  low_confidence: { 
    label: "Low Confidence Score", 
    color: "bg-amber-500/10 text-amber-700 dark:text-amber-400" 
  },
  transcript_error: { 
    label: "Transcript Error", 
    color: "bg-red-500/10 text-red-700 dark:text-red-400" 
  },
  manual_request: { 
    label: "Manual Review Request", 
    color: "bg-blue-500/10 text-blue-700 dark:text-blue-400" 
  },
};

const priorityColors: Record<string, string> = {
  high: "bg-red-500",
  medium: "bg-amber-500",
  low: "bg-blue-500",
};

export function FlaggedQueue({ 
  items, 
  onReview, 
  onDismiss, 
  onReprocess,
  className 
}: FlaggedQueueProps) {
  const [notes, setNotes] = useState<Record<string, string>>({});

  const sortedItems = [...items].sort((a, b) => {
    const priorityOrder = { high: 0, medium: 1, low: 2 };
    return priorityOrder[a.priority] - priorityOrder[b.priority];
  });

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit'
    });
  };

  if (items.length === 0) {
    return (
      <Card className={className}>
        <CardContent className="py-12">
          <div className="text-center text-muted-foreground">
            <Check className="w-12 h-12 mx-auto mb-3 opacity-30" />
            <h3 className="font-medium mb-1">All caught up!</h3>
            <p className="text-sm">No items need review at this time.</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className={cn("overflow-hidden", className)}>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-amber-500" />
              Review Queue
            </CardTitle>
            <CardDescription>
              {items.length} item{items.length !== 1 ? 's' : ''} require attention
            </CardDescription>
          </div>
          <div className="flex gap-2">
            <Badge variant="outline" className="gap-1">
              <div className={cn("w-2 h-2 rounded-full", priorityColors.high)} />
              {items.filter(i => i.priority === "high").length} High
            </Badge>
            <Badge variant="outline" className="gap-1">
              <div className={cn("w-2 h-2 rounded-full", priorityColors.medium)} />
              {items.filter(i => i.priority === "medium").length} Med
            </Badge>
          </div>
        </div>
      </CardHeader>
      <CardContent className="p-0">
        <Accordion type="single" collapsible className="w-full">
          {sortedItems.map((item) => (
            <AccordionItem 
              key={item.id} 
              value={item.id}
              className="border-b last:border-0"
            >
              <AccordionTrigger className="px-4 py-3 hover:bg-muted/50 hover:no-underline">
                <div className="flex items-center gap-3 w-full">
                  <div className={cn(
                    "w-2 h-2 rounded-full shrink-0",
                    priorityColors[item.priority]
                  )} />
                  <Avatar className="h-8 w-8 shrink-0">
                    <AvatarFallback className="text-xs bg-primary/10 text-primary">
                      {item.name.split(' ').map(n => n[0]).join('')}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0 text-left">
                    <p className="font-medium text-sm truncate">{item.name}</p>
                    <p className="text-xs text-muted-foreground flex items-center gap-2">
                      <Clock className="w-3 h-3" />
                      {formatDate(item.createdAt)}
                    </p>
                  </div>
                  <Badge 
                    variant="outline" 
                    className={cn("shrink-0 text-xs", issueTypeLabels[item.issueType].color)}
                  >
                    {issueTypeLabels[item.issueType].label}
                  </Badge>
                </div>
              </AccordionTrigger>
              <AccordionContent className="px-4 pb-4">
                <div className="space-y-4 pt-2">
                  {/* Issue Details */}
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <p className="text-muted-foreground">Score</p>
                      <p className="font-medium">{item.score}/100</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Confidence</p>
                      <p className={cn(
                        "font-medium",
                        item.confidence < 0.85 && "text-amber-600"
                      )}>
                        {(item.confidence * 100).toFixed(0)}%
                      </p>
                    </div>
                  </div>

                  {/* Notes */}
                  {item.notes && (
                    <div className="p-3 rounded-lg bg-muted/50 text-sm">
                      <p className="text-muted-foreground text-xs mb-1">Previous Notes</p>
                      <p>{item.notes}</p>
                    </div>
                  )}

                  {/* Add Notes */}
                  <div>
                    <Textarea
                      placeholder="Add review notes..."
                      value={notes[item.id] || ""}
                      onChange={(e) => setNotes({ ...notes, [item.id]: e.target.value })}
                      className="min-h-[80px] resize-none"
                      data-testid={`textarea-notes-${item.id}`}
                    />
                  </div>

                  {/* Actions */}
                  <div className="flex gap-2">
                    <Button 
                      onClick={() => onReview(item.id)}
                      size="sm"
                      className="flex-1"
                      data-testid={`button-review-${item.id}`}
                    >
                      <Eye className="w-4 h-4 mr-2" />
                      Review Transcript
                    </Button>
                    <Button
                      onClick={() => onReprocess(item.id)}
                      size="sm"
                      variant="outline"
                      data-testid={`button-reprocess-${item.id}`}
                    >
                      <RefreshCw className="w-4 h-4" />
                    </Button>
                    <Button
                      onClick={() => onDismiss(item.id)}
                      size="sm"
                      variant="ghost"
                      data-testid={`button-dismiss-${item.id}`}
                    >
                      <X className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </CardContent>
    </Card>
  );
}

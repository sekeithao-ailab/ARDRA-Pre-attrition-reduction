import { cn } from "@/lib/utils";
import { Check, BookOpen, Mic, Monitor } from "lucide-react";
import { Progress } from "@/components/ui/progress";

interface Step {
  id: string;
  title: string;
  description?: string;
  icon: "reading" | "recording" | "digital" | "complete";
}

interface ProgressStepperProps {
  steps: Step[];
  currentStep: number;
  className?: string;
}

const stepIcons = {
  reading: BookOpen,
  recording: Mic,
  digital: Monitor,
  complete: Check,
};

export function ProgressStepper({ steps, currentStep, className }: ProgressStepperProps) {
  const progress = Math.round(((currentStep) / steps.length) * 100);

  return (
    <div className={cn("sticky top-0 z-50 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 border-b", className)}>
      <div className="max-w-3xl mx-auto px-4 py-4">
        <div className="flex items-center justify-between mb-3">
          {steps.map((step, index) => {
            const Icon = stepIcons[step.icon];
            const isCompleted = index < currentStep;
            const isCurrent = index === currentStep;

            return (
              <div 
                key={step.id}
                className="flex items-center"
                data-testid={`step-${step.id}`}
              >
                <div
                  className={cn(
                    "flex items-center justify-center w-10 h-10 rounded-full border-2 transition-all duration-200",
                    isCompleted && "bg-primary border-primary text-primary-foreground",
                    isCurrent && "border-primary text-primary bg-primary/10",
                    !isCompleted && !isCurrent && "border-muted text-muted-foreground"
                  )}
                >
                  {isCompleted ? (
                    <Check className="w-5 h-5" />
                  ) : (
                    <Icon className="w-5 h-5" />
                  )}
                </div>
                <div className="hidden sm:block ml-3">
                  <p className={cn(
                    "text-sm font-medium",
                    isCurrent && "text-primary",
                    !isCompleted && !isCurrent && "text-muted-foreground"
                  )}>
                    {step.title}
                  </p>
                  {step.description && (
                    <p className="text-xs text-muted-foreground">{step.description}</p>
                  )}
                </div>
                {index < steps.length - 1 && (
                  <div 
                    className={cn(
                      "hidden sm:block w-12 h-0.5 mx-4",
                      isCompleted ? "bg-primary" : "bg-muted"
                    )}
                  />
                )}
              </div>
            );
          })}
        </div>
        <Progress value={progress} className="h-1.5" data-testid="progress-bar" />
        <p className="text-xs text-muted-foreground mt-2 text-center">
          Step {currentStep + 1} of {steps.length} - {progress}% Complete
        </p>
      </div>
    </div>
  );
}

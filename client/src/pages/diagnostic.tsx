import { useState, useCallback } from "react";
import { useLocation } from "wouter";
import { useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ProgressStepper } from "@/components/progress-stepper";
import { ConsentModal } from "@/components/consent-modal";
import { ReadingPassage, samplePassage } from "@/components/reading-passage";
import { AudioRecorder } from "@/components/audio-recorder";
import { DigitalSkillsTasks } from "@/components/digital-skills-tasks";
import { CompositeScoreCard } from "@/components/score-badge";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { Loader2, Check, ArrowRight, BookOpen, Sparkles } from "lucide-react";

type DiagnosticStep = "consent" | "reading" | "recording" | "digital" | "processing" | "results";

interface DiagnosticResult {
  rc: number;
  fl: number;
  dl: number;
  composite: number;
  confidence: number;
  microTips: string[];
  cohortType: string;
}

const steps = [
  { id: "reading", title: "Reading", description: "Comprehension", icon: "reading" as const },
  { id: "recording", title: "Read-Aloud", description: "Fluency", icon: "recording" as const },
  { id: "digital", title: "Digital Skills", description: "Literacy", icon: "digital" as const },
];

export default function DiagnosticPage() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  
  const [currentStep, setCurrentStep] = useState<DiagnosticStep>("consent");
  const [consentGiven, setConsentGiven] = useState(false);
  const [diagnosticData, setDiagnosticData] = useState({
    summary: "",
    comprehensionAnswers: [] as { questionId: string; answer: string }[],
    audioBlob: null as Blob | null,
    audioDuration: 0,
    digitalResults: [] as { taskId: string; success: boolean; timeTaken?: number }[],
  });
  const [result, setResult] = useState<DiagnosticResult | null>(null);

  const submitMutation = useMutation({
    mutationFn: async (data: typeof diagnosticData) => {
      // Convert audio to base64
      let audioBase64 = "";
      if (data.audioBlob) {
        audioBase64 = await new Promise<string>((resolve) => {
          const reader = new FileReader();
          reader.onloadend = () => {
            const base64 = (reader.result as string).split(',')[1];
            resolve(base64);
          };
          reader.readAsDataURL(data.audioBlob);
        });
      }

      const response = await apiRequest("POST", "/api/diagnostic/submit", {
        student_id: "demo_student",
        passage_id: samplePassage.id,
        summary: data.summary,
        comprehension_answers: data.comprehensionAnswers.map(a => ({
          question_id: a.questionId,
          answer: a.answer
        })),
        audio_base64: audioBase64,
        audio_duration: data.audioDuration,
        digital_task_results: data.digitalResults.map(r => ({
          task_id: r.taskId,
          success: r.success,
          time_taken: r.timeTaken
        })),
        recording_consent: true,
      });

      return response.json();
    },
    onSuccess: (data) => {
      setResult({
        rc: data.rc_score_100 || 75,
        fl: data.fl_score_100 || 68,
        dl: data.dl_score || 82,
        composite: data.composite || 74,
        confidence: data.confidence || 0.88,
        microTips: data.micro_tips || [
          "Focus on identifying main ideas in complex texts",
          "Practice reading aloud to improve fluency and expression",
          "Continue building familiarity with digital tools"
        ],
        cohortType: data.cohort_type || "ComprehensionLab"
      });
      setCurrentStep("results");
    },
    onError: (error) => {
      toast({
        title: "Submission Error",
        description: "There was an issue processing your assessment. Please try again.",
        variant: "destructive",
      });
      console.error("Submission error:", error);
    },
  });

  const handleConsent = () => {
    setConsentGiven(true);
    setCurrentStep("reading");
  };

  const handleDecline = () => {
    setLocation("/");
    toast({
      title: "Consent Required",
      description: "You must consent to recording to complete the assessment.",
    });
  };

  const handleReadingComplete = (summary: string, answers: { questionId: string; answer: string }[]) => {
    setDiagnosticData(prev => ({
      ...prev,
      summary,
      comprehensionAnswers: answers,
    }));
    setCurrentStep("recording");
  };

  const handleRecordingComplete = (audioBlob: Blob, duration: number) => {
    setDiagnosticData(prev => ({
      ...prev,
      audioBlob,
      audioDuration: duration,
    }));
    setCurrentStep("digital");
  };

  const handleDigitalComplete = (results: { taskId: string; success: boolean; timeTaken?: number }[]) => {
    const updatedData = {
      ...diagnosticData,
      digitalResults: results,
    };
    setDiagnosticData(updatedData);
    setCurrentStep("processing");
    submitMutation.mutate(updatedData);
  };

  const getCurrentStepIndex = () => {
    const stepMap: Record<string, number> = {
      reading: 0,
      recording: 1,
      digital: 2,
      processing: 3,
      results: 3,
    };
    return stepMap[currentStep] ?? 0;
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Consent Modal */}
      {currentStep === "consent" && (
        <ConsentModal onConsent={handleConsent} onDecline={handleDecline} />
      )}

      {/* Progress Stepper */}
      {currentStep !== "consent" && currentStep !== "results" && (
        <ProgressStepper 
          steps={steps} 
          currentStep={getCurrentStepIndex()} 
        />
      )}

      {/* Main Content */}
      <main className="max-w-3xl mx-auto px-4 py-8">
        {/* Reading Comprehension */}
        {currentStep === "reading" && (
          <ReadingPassage 
            passage={samplePassage} 
            onComplete={handleReadingComplete}
          />
        )}

        {/* Audio Recording */}
        {currentStep === "recording" && (
          <div className="space-y-6">
            <div>
              <h2 className="text-2xl font-bold">Read-Aloud Recording</h2>
              <p className="text-muted-foreground mt-1">
                Read the passage aloud at a comfortable pace. Focus on clarity and expression.
              </p>
            </div>

            <Card className="p-4 bg-muted/50 border-l-4 border-blue-500">
              <div className="flex gap-3">
                <BookOpen className="w-5 h-5 text-blue-500 shrink-0 mt-0.5" />
                <div>
                  <h3 className="font-medium mb-1">Passage to Read</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {samplePassage.content.substring(0, 300)}...
                  </p>
                </div>
              </div>
            </Card>

            <AudioRecorder 
              onRecordingComplete={handleRecordingComplete}
              maxDuration={180}
            />

            <div className="flex justify-between">
              <Button 
                variant="outline" 
                onClick={() => setCurrentStep("reading")}
              >
                Back to Reading
              </Button>
              <div className="flex gap-2">
                <Button 
                  variant="ghost" 
                  onClick={() => {
                    setDiagnosticData(prev => ({
                      ...prev,
                      audioBlob: new Blob([], { type: 'audio/webm' }),
                      audioDuration: 0,
                    }));
                    setCurrentStep("digital");
                  }}
                  data-testid="button-skip-audio"
                >
                  Skip for Demo
                </Button>
                {diagnosticData.audioBlob && (
                  <Button onClick={() => setCurrentStep("digital")}>
                    Continue to Digital Skills
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Digital Skills */}
        {currentStep === "digital" && (
          <div className="space-y-6">
            <div>
              <h2 className="text-2xl font-bold">Digital Skills Assessment</h2>
              <p className="text-muted-foreground mt-1">
                Complete these tasks to demonstrate your digital literacy.
              </p>
            </div>

            <DigitalSkillsTasks onComplete={handleDigitalComplete} />
          </div>
        )}

        {/* Processing */}
        {currentStep === "processing" && (
          <Card className="text-center py-12">
            <CardContent className="space-y-6">
              <div className="w-16 h-16 mx-auto rounded-full bg-primary/10 flex items-center justify-center">
                <Loader2 className="w-8 h-8 text-primary animate-spin" />
              </div>
              <div>
                <h2 className="text-xl font-semibold">Processing Your Assessment</h2>
                <p className="text-muted-foreground mt-2">
                  Our AI is analyzing your responses. This usually takes less than a minute.
                </p>
              </div>
              <div className="flex justify-center gap-2 text-sm text-muted-foreground">
                <Check className="w-4 h-4 text-emerald-500" />
                <span>Reading comprehension analyzed</span>
              </div>
              <div className="flex justify-center gap-2 text-sm text-muted-foreground">
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Processing audio recording...</span>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Results */}
        {currentStep === "results" && result && (
          <div className="space-y-8">
            <div className="text-center">
              <div className="w-16 h-16 mx-auto rounded-full bg-emerald-500/10 flex items-center justify-center mb-4">
                <Check className="w-8 h-8 text-emerald-500" />
              </div>
              <h1 className="text-2xl font-bold">Assessment Complete!</h1>
              <p className="text-muted-foreground mt-2">
                Here's a summary of your readiness scores
              </p>
            </div>

            <CompositeScoreCard 
              rc={result.rc}
              fl={result.fl}
              dl={result.dl}
              composite={result.composite}
              confidence={result.confidence}
            />

            {/* Cohort Assignment */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-primary" />
                  Your Learning Path
                </CardTitle>
                <CardDescription>
                  Based on your assessment, you've been assigned to the following cohort
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="p-4 rounded-lg bg-primary/10 border border-primary/20">
                  <p className="font-semibold text-lg text-primary">{result.cohortType}</p>
                  <p className="text-sm text-muted-foreground mt-1">
                    You'll receive an email with your session schedule and Zoom link shortly.
                  </p>
                </div>
              </CardContent>
            </Card>

            {/* Micro Tips */}
            <Card>
              <CardHeader>
                <CardTitle>Personalized Tips</CardTitle>
                <CardDescription>
                  Here are some suggestions to help you prepare for your sessions
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="space-y-3">
                  {result.microTips.map((tip, index) => (
                    <li key={index} className="flex gap-3">
                      <span className="w-6 h-6 rounded-full bg-primary/10 text-primary flex items-center justify-center text-sm shrink-0">
                        {index + 1}
                      </span>
                      <span className="text-sm">{tip}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>

            <div className="text-center">
              <Button onClick={() => setLocation("/")} size="lg">
                Return to Home
              </Button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

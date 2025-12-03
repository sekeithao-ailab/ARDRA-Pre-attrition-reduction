import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  BookOpen, 
  Mic, 
  Monitor, 
  Users, 
  BarChart3, 
  ArrowRight,
  CheckCircle,
  Clock,
  Target,
  Sparkles
} from "lucide-react";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <div className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-background to-background" />
        <div className="relative max-w-6xl mx-auto px-4 py-16 sm:py-24">
          <div className="text-center">
            <Badge variant="outline" className="mb-4 px-4 py-1">
              <Sparkles className="w-3 h-3 mr-1" />
              Pre-Onboarding Readiness System
            </Badge>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight mb-6">
              <span className="text-primary">ARDRA</span>
              <br />
              <span className="text-foreground">Adaptive Reading & Digital-Readiness Accelerator</span>
            </h1>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto mb-8">
              Diagnose reading comprehension, oral fluency, and digital literacy. 
              Automatically place students into targeted micro-learning cohorts 
              so they arrive at onboarding ready.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/diagnostic">
                <Button size="lg" className="gap-2" data-testid="button-start-assessment">
                  Start Assessment
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
              <Link href="/dashboard">
                <Button size="lg" variant="outline" data-testid="button-coach-portal">
                  Coach Portal
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="max-w-6xl mx-auto px-4 py-16">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold mb-4">How It Works</h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            A 20-25 minute multimodal assessment that automatically places students 
            into the right learning path.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          <Card className="text-center">
            <CardHeader>
              <div className="w-12 h-12 mx-auto mb-4 rounded-full bg-blue-500/10 flex items-center justify-center">
                <BookOpen className="w-6 h-6 text-blue-500" />
              </div>
              <CardTitle>Reading Comprehension</CardTitle>
              <CardDescription>
                Read a passage and summarize the main ideas
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="text-sm text-muted-foreground space-y-2">
                <li>Short passage with comprehension prompts</li>
                <li>Free-text summary assessment</li>
                <li>AI-powered scoring with feedback</li>
              </ul>
            </CardContent>
          </Card>

          <Card className="text-center">
            <CardHeader>
              <div className="w-12 h-12 mx-auto mb-4 rounded-full bg-purple-500/10 flex items-center justify-center">
                <Mic className="w-6 h-6 text-purple-500" />
              </div>
              <CardTitle>Read-Aloud Fluency</CardTitle>
              <CardDescription>
                Record yourself reading a passage aloud
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="text-sm text-muted-foreground space-y-2">
                <li>Words per minute analysis</li>
                <li>Pronunciation accuracy scoring</li>
                <li>Prosody and expression feedback</li>
              </ul>
            </CardContent>
          </Card>

          <Card className="text-center">
            <CardHeader>
              <div className="w-12 h-12 mx-auto mb-4 rounded-full bg-amber-500/10 flex items-center justify-center">
                <Monitor className="w-6 h-6 text-amber-500" />
              </div>
              <CardTitle>Digital Skills</CardTitle>
              <CardDescription>
                Complete common digital tasks
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="text-sm text-muted-foreground space-y-2">
                <li>File upload and navigation</li>
                <li>Form completion exercises</li>
                <li>LMS interface familiarity</li>
              </ul>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Cohort Types Section */}
      <div className="bg-muted/30 py-16">
        <div className="max-w-6xl mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-4">Personalized Learning Paths</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Based on your assessment, you'll be placed in a cohort designed 
              for your specific needs.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card className="border-emerald-500/20 bg-emerald-500/5">
              <CardHeader className="pb-3">
                <Badge className="w-fit bg-emerald-500 text-white">GREEN</Badge>
                <CardTitle className="text-base">Ready to Go</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  Composite 85+. No required sessions. Optional enrichment available.
                </p>
              </CardContent>
            </Card>

            <Card className="border-blue-500/20 bg-blue-500/5">
              <CardHeader className="pb-3">
                <Badge className="w-fit bg-blue-500 text-white">FluencyLab</Badge>
                <CardTitle className="text-base">Fluency Focus</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  2-3 sessions focusing on reading speed, pronunciation, and expression.
                </p>
              </CardContent>
            </Card>

            <Card className="border-purple-500/20 bg-purple-500/5">
              <CardHeader className="pb-3">
                <Badge className="w-fit bg-purple-500 text-white">ComprehensionLab</Badge>
                <CardTitle className="text-base">Comprehension Focus</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  2-3 sessions on main idea identification, inference, and analysis.
                </p>
              </CardContent>
            </Card>

            <Card className="border-red-500/20 bg-red-500/5">
              <CardHeader className="pb-3">
                <Badge className="w-fit bg-red-500 text-white">RESCUE</Badge>
                <CardTitle className="text-base">Intensive Support</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  3-5 sessions plus 1-on-1 coaching for comprehensive skill building.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* Stats Section */}
      <div className="max-w-6xl mx-auto px-4 py-16">
        <div className="grid md:grid-cols-4 gap-8 text-center">
          <div>
            <div className="text-4xl font-bold text-primary mb-2">80%</div>
            <p className="text-muted-foreground">Diagnostic Completion Rate</p>
          </div>
          <div>
            <div className="text-4xl font-bold text-primary mb-2">78%</div>
            <p className="text-muted-foreground">Session Attendance</p>
          </div>
          <div>
            <div className="text-4xl font-bold text-primary mb-2">-18%</div>
            <p className="text-muted-foreground">Pre-Attrition Reduction</p>
          </div>
          <div>
            <div className="text-4xl font-bold text-primary mb-2">&lt;5 min</div>
            <p className="text-muted-foreground">Processing Time</p>
          </div>
        </div>
      </div>

      {/* CTA Section */}
      <div className="bg-primary text-primary-foreground py-16">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold mb-4">Ready to Get Started?</h2>
          <p className="text-primary-foreground/80 mb-8 max-w-2xl mx-auto">
            Complete the diagnostic assessment now and receive your personalized 
            learning path within minutes.
          </p>
          <Link href="/diagnostic">
            <Button 
              size="lg" 
              variant="secondary"
              className="gap-2"
              data-testid="button-cta-assessment"
            >
              Begin Assessment
              <ArrowRight className="w-4 h-4" />
            </Button>
          </Link>
        </div>
      </div>

      {/* Footer */}
      <footer className="border-t py-8">
        <div className="max-w-6xl mx-auto px-4 text-center text-sm text-muted-foreground">
          <p>ARDRA - Adaptive Reading & Digital-Readiness Accelerator</p>
          <p className="mt-1">A Campus Student Success Initiative</p>
        </div>
      </footer>
    </div>
  );
}

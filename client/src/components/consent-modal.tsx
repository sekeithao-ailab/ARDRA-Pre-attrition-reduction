import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Shield, FileText, Clock, Trash2 } from "lucide-react";

interface ConsentModalProps {
  onConsent: () => void;
  onDecline: () => void;
}

export function ConsentModal({ onConsent, onDecline }: ConsentModalProps) {
  const [agreed, setAgreed] = useState(false);

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <Card className="w-full max-w-2xl max-h-[90vh] flex flex-col">
        <CardHeader className="pb-4">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
              <Shield className="w-5 h-5 text-primary" />
            </div>
            <div>
              <CardTitle className="text-xl">Recording Consent</CardTitle>
              <CardDescription>FERPA-Compliant Data Collection Notice</CardDescription>
            </div>
          </div>
        </CardHeader>
        
        <CardContent className="flex-1 overflow-hidden pb-0">
          <ScrollArea className="h-[300px] pr-4">
            <div className="space-y-6 text-sm">
              <section>
                <h3 className="font-semibold text-base mb-2 flex items-center gap-2">
                  <FileText className="w-4 h-4" />
                  Purpose of Recording
                </h3>
                <p className="text-muted-foreground">
                  As part of the ARDRA (Adaptive Reading & Digital-Readiness Accelerator) diagnostic assessment, 
                  we will record your voice while you read a passage aloud. This recording is used to assess 
                  your oral reading fluency, including:
                </p>
                <ul className="list-disc list-inside mt-2 text-muted-foreground space-y-1">
                  <li>Words read correctly per minute</li>
                  <li>Pronunciation accuracy</li>
                  <li>Reading expression and pacing</li>
                </ul>
              </section>

              <section>
                <h3 className="font-semibold text-base mb-2 flex items-center gap-2">
                  <Clock className="w-4 h-4" />
                  Data Retention Policy
                </h3>
                <p className="text-muted-foreground">
                  Your audio recording will be:
                </p>
                <ul className="list-disc list-inside mt-2 text-muted-foreground space-y-1">
                  <li>Stored securely using industry-standard encryption (AES-256)</li>
                  <li>Retained for a maximum of 90 days after your enrollment date</li>
                  <li>Used only for the purpose of assessing your reading fluency</li>
                  <li>Accessible only to authorized educational staff and coaches</li>
                </ul>
              </section>

              <section>
                <h3 className="font-semibold text-base mb-2 flex items-center gap-2">
                  <Shield className="w-4 h-4" />
                  Your FERPA Rights
                </h3>
                <p className="text-muted-foreground">
                  Under the Family Educational Rights and Privacy Act (FERPA), you have the right to:
                </p>
                <ul className="list-disc list-inside mt-2 text-muted-foreground space-y-1">
                  <li>Access your educational records, including this recording</li>
                  <li>Request amendment of records you believe are inaccurate</li>
                  <li>Consent to disclosure of personally identifiable information</li>
                  <li>File a complaint with the U.S. Department of Education</li>
                </ul>
              </section>

              <section>
                <h3 className="font-semibold text-base mb-2 flex items-center gap-2">
                  <Trash2 className="w-4 h-4" />
                  Data Deletion
                </h3>
                <p className="text-muted-foreground">
                  You may request deletion of your recording at any time by contacting the 
                  Onboarding Support team. Note that deleting your recording may affect the 
                  accuracy of your fluency assessment.
                </p>
              </section>

              <section className="p-4 bg-muted/50 rounded-lg">
                <p className="text-muted-foreground">
                  <strong>Questions?</strong> Contact the Onboarding Support team at{" "}
                  <span className="text-primary">support@campus.edu</span> or speak with 
                  your assigned Success Coach.
                </p>
              </section>
            </div>
          </ScrollArea>
        </CardContent>

        <CardFooter className="flex flex-col gap-4 pt-6">
          <div className="flex items-start gap-3 w-full">
            <Checkbox 
              id="consent" 
              checked={agreed}
              onCheckedChange={(checked) => setAgreed(checked === true)}
              data-testid="checkbox-consent"
            />
            <label 
              htmlFor="consent" 
              className="text-sm cursor-pointer leading-relaxed"
            >
              I have read and understand the above notice. I consent to having my voice 
              recorded for the purpose of assessing my reading fluency as part of the 
              ARDRA diagnostic assessment.
            </label>
          </div>

          <div className="flex gap-3 w-full">
            <Button 
              variant="outline" 
              onClick={onDecline}
              className="flex-1"
              data-testid="button-decline-consent"
            >
              Decline
            </Button>
            <Button 
              onClick={onConsent}
              disabled={!agreed}
              className="flex-1"
              data-testid="button-accept-consent"
            >
              I Agree & Continue
            </Button>
          </div>
        </CardFooter>
      </Card>
    </div>
  );
}

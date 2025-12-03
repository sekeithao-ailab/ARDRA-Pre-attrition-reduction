import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { BookOpen, Lightbulb } from "lucide-react";

export interface PassageData {
  id: string;
  title: string;
  content: string;
  wordCount: number;
  questions: {
    id: string;
    question: string;
    options: string[];
    correctAnswer?: string;
  }[];
}

interface ReadingPassageProps {
  passage: PassageData;
  onComplete: (summary: string, answers: { questionId: string; answer: string }[]) => void;
  className?: string;
}

export function ReadingPassage({ passage, onComplete, className }: ReadingPassageProps) {
  const [summary, setSummary] = useState("");
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [charCount, setCharCount] = useState(0);

  const minChars = 100;
  const maxChars = 1000;

  const handleSummaryChange = (value: string) => {
    setSummary(value);
    setCharCount(value.length);
  };

  const handleAnswerChange = (questionId: string, answer: string) => {
    setAnswers({ ...answers, [questionId]: answer });
  };

  const handleSubmit = () => {
    const formattedAnswers = Object.entries(answers).map(([questionId, answer]) => ({
      questionId,
      answer
    }));
    onComplete(summary, formattedAnswers);
  };

  const isComplete = summary.length >= minChars && 
    passage.questions.every(q => answers[q.id]);

  return (
    <div className={cn("space-y-6", className)}>
      {/* Reading Passage Card */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2 text-primary mb-2">
            <BookOpen className="w-5 h-5" />
            <span className="text-sm font-medium uppercase tracking-wide">Reading Passage</span>
          </div>
          <CardTitle className="text-xl">{passage.title}</CardTitle>
          <CardDescription>
            Read the passage below carefully. You will be asked to summarize it and answer comprehension questions.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="p-6 bg-muted/50 rounded-lg border leading-relaxed text-base">
            {passage.content.split('\n').map((paragraph, i) => (
              <p key={i} className={cn(i > 0 && "mt-4")}>
                {paragraph}
              </p>
            ))}
          </div>
          <div className="mt-3 text-sm text-muted-foreground flex justify-between">
            <span>Word count: {passage.wordCount}</span>
            <span>Take your time to understand the main ideas</span>
          </div>
        </CardContent>
      </Card>

      {/* Summary Section */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2 text-primary mb-2">
            <Lightbulb className="w-5 h-5" />
            <span className="text-sm font-medium uppercase tracking-wide">Your Summary</span>
          </div>
          <CardTitle className="text-lg">Summarize What You Read</CardTitle>
          <CardDescription>
            In your own words, explain what the passage was about. Include the main idea and key supporting details.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <Textarea
              value={summary}
              onChange={(e) => handleSummaryChange(e.target.value)}
              placeholder="Write your summary here. What was the passage mainly about? What were the key points?"
              className="min-h-[150px] resize-none"
              maxLength={maxChars}
              data-testid="textarea-summary"
            />
            <div className="flex justify-between text-sm">
              <span className={cn(
                "transition-colors",
                charCount < minChars && "text-amber-500",
                charCount >= minChars && "text-emerald-500"
              )}>
                {charCount} / {minChars} minimum characters
                {charCount >= minChars && " (met)"}
              </span>
              <span className="text-muted-foreground">
                {maxChars - charCount} characters remaining
              </span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Comprehension Questions */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Comprehension Questions</CardTitle>
          <CardDescription>
            Answer the following questions based on the passage you read.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {passage.questions.map((question, index) => (
            <div key={question.id} className="space-y-3">
              <Label className="text-base font-medium">
                {index + 1}. {question.question}
              </Label>
              <RadioGroup
                value={answers[question.id] || ""}
                onValueChange={(value) => handleAnswerChange(question.id, value)}
                className="space-y-2"
              >
                {question.options.map((option, optIndex) => (
                  <div key={optIndex} className="flex items-center space-x-3">
                    <RadioGroupItem 
                      value={option} 
                      id={`${question.id}-${optIndex}`}
                      data-testid={`radio-${question.id}-${optIndex}`}
                    />
                    <Label 
                      htmlFor={`${question.id}-${optIndex}`}
                      className="font-normal cursor-pointer flex-1"
                    >
                      {option}
                    </Label>
                  </div>
                ))}
              </RadioGroup>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Submit Button */}
      <div className="flex justify-end">
        <Button
          onClick={handleSubmit}
          disabled={!isComplete}
          size="lg"
          data-testid="button-submit-reading"
        >
          Continue to Read-Aloud Recording
        </Button>
      </div>
    </div>
  );
}

// Sample passage data
export const samplePassage: PassageData = {
  id: "passage_1",
  title: "The Power of Digital Literacy",
  content: `In today's rapidly evolving technological landscape, digital literacy has become as fundamental as reading and writing. Digital literacy encompasses the ability to find, evaluate, create, and communicate information using digital technologies. It goes beyond simply knowing how to use a computer or smartphone; it involves understanding how to navigate the digital world effectively and responsibly.

The importance of digital literacy in education cannot be overstated. Students who develop strong digital skills are better prepared for the modern workforce, where technology plays a central role in nearly every industry. From healthcare to finance, manufacturing to creative arts, professionals must be able to use digital tools to collaborate, solve problems, and innovate.

Moreover, digital literacy is essential for civic participation in the 21st century. Citizens need to be able to access and evaluate online information critically, distinguish between reliable and unreliable sources, and engage in digital discourse responsibly. Without these skills, individuals are at risk of falling prey to misinformation and being excluded from important conversations happening in digital spaces.

Educational institutions have a responsibility to ensure that all students have the opportunity to develop digital literacy skills. This includes providing access to technology, integrating digital tools into the curriculum, and teaching students how to use technology safely and ethically. By prioritizing digital literacy, schools can help bridge the digital divide and prepare students for success in an increasingly connected world.`,
  wordCount: 238,
  questions: [
    {
      id: "q1",
      question: "According to the passage, what does digital literacy involve beyond knowing how to use devices?",
      options: [
        "Playing video games professionally",
        "Understanding how to navigate the digital world effectively and responsibly",
        "Creating social media accounts",
        "Memorizing keyboard shortcuts"
      ],
      correctAnswer: "Understanding how to navigate the digital world effectively and responsibly"
    },
    {
      id: "q2",
      question: "Why is digital literacy important for civic participation?",
      options: [
        "It helps people vote online",
        "It allows citizens to access and evaluate online information critically",
        "It makes people more popular on social media",
        "It is required by law"
      ],
      correctAnswer: "It allows citizens to access and evaluate online information critically"
    },
    {
      id: "q3",
      question: "What responsibility do educational institutions have regarding digital literacy?",
      options: [
        "Banning all technology from classrooms",
        "Only teaching computer programming",
        "Providing access to technology and teaching students to use it safely and ethically",
        "Requiring students to buy their own devices"
      ],
      correctAnswer: "Providing access to technology and teaching students to use it safely and ethically"
    }
  ]
};

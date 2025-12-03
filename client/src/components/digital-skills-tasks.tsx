import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { 
  Upload, 
  FileText, 
  Check, 
  X, 
  ChevronRight, 
  Folder, 
  Settings, 
  User, 
  HelpCircle,
  Mail,
  Calendar,
  BookOpen
} from "lucide-react";

interface TaskResult {
  taskId: string;
  success: boolean;
  timeTaken?: number;
}

interface DigitalSkillsTasksProps {
  onComplete: (results: TaskResult[]) => void;
  className?: string;
}

interface Task {
  id: string;
  title: string;
  description: string;
  type: "upload" | "form" | "navigate" | "email" | "calendar";
}

const tasks: Task[] = [
  {
    id: "task_1",
    title: "Upload a Document",
    description: "Upload a file to the virtual document folder",
    type: "upload"
  },
  {
    id: "task_2",
    title: "Complete a Form",
    description: "Fill out your student information",
    type: "form"
  },
  {
    id: "task_3",
    title: "Navigate the LMS",
    description: "Find and click on the Assignments section",
    type: "navigate"
  },
  {
    id: "task_4",
    title: "Access Your Email",
    description: "Open the campus email inbox",
    type: "email"
  }
];

export function DigitalSkillsTasks({ onComplete, className }: DigitalSkillsTasksProps) {
  const [currentTask, setCurrentTask] = useState(0);
  const [results, setResults] = useState<TaskResult[]>([]);
  const [taskStartTime, setTaskStartTime] = useState<number>(Date.now());

  const completeTask = (success: boolean) => {
    const timeTaken = (Date.now() - taskStartTime) / 1000;
    const newResult: TaskResult = {
      taskId: tasks[currentTask].id,
      success,
      timeTaken
    };
    
    const newResults = [...results, newResult];
    setResults(newResults);

    if (currentTask < tasks.length - 1) {
      setCurrentTask(currentTask + 1);
      setTaskStartTime(Date.now());
    } else {
      onComplete(newResults);
    }
  };

  const task = tasks[currentTask];
  const progress = ((currentTask) / tasks.length) * 100;

  return (
    <Card className={cn("overflow-hidden", className)}>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-lg">Digital Skills Assessment</CardTitle>
            <CardDescription>Complete the following tasks to test your digital literacy</CardDescription>
          </div>
          <Badge variant="outline">
            Task {currentTask + 1} of {tasks.length}
          </Badge>
        </div>
        <div className="h-2 bg-muted rounded-full overflow-hidden mt-4">
          <div 
            className="h-full bg-primary transition-all duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>
      </CardHeader>

      <CardContent>
        {/* Task Cards Overview */}
        <div className="grid grid-cols-4 gap-2 mb-6">
          {tasks.map((t, i) => {
            const result = results.find(r => r.taskId === t.id);
            const isCompleted = result !== undefined;
            const isCurrent = i === currentTask;

            return (
              <div
                key={t.id}
                className={cn(
                  "p-2 rounded-lg text-center text-xs transition-all",
                  isCompleted && result.success && "bg-emerald-500/10 border border-emerald-500/20",
                  isCompleted && !result.success && "bg-red-500/10 border border-red-500/20",
                  isCurrent && !isCompleted && "bg-primary/10 border border-primary/20",
                  !isCompleted && !isCurrent && "bg-muted"
                )}
              >
                {isCompleted ? (
                  result.success ? (
                    <Check className="w-4 h-4 mx-auto text-emerald-500" />
                  ) : (
                    <X className="w-4 h-4 mx-auto text-red-500" />
                  )
                ) : (
                  <span className={cn(
                    "font-medium",
                    isCurrent && "text-primary"
                  )}>{i + 1}</span>
                )}
              </div>
            );
          })}
        </div>

        {/* Current Task */}
        <div className="rounded-lg border bg-card p-6">
          <h3 className="font-semibold text-lg mb-2">{task.title}</h3>
          <p className="text-sm text-muted-foreground mb-6">{task.description}</p>

          {task.type === "upload" && <UploadTask onComplete={completeTask} />}
          {task.type === "form" && <FormTask onComplete={completeTask} />}
          {task.type === "navigate" && <NavigateTask onComplete={completeTask} />}
          {task.type === "email" && <EmailTask onComplete={completeTask} />}

          <div className="mt-4 pt-4 border-t text-center">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => completeTask(true)}
              data-testid="button-skip-task"
            >
              Skip Task (Demo)
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

// Upload Task Component
function UploadTask({ onComplete }: { onComplete: (success: boolean) => void }) {
  const [file, setFile] = useState<File | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
    }
  };

  const handleUpload = () => {
    if (file) {
      onComplete(true);
    }
  };

  return (
    <div className="space-y-4">
      <div className="border-2 border-dashed rounded-lg p-8 text-center hover:border-primary/50 transition-colors">
        <input
          type="file"
          id="file-upload"
          className="hidden"
          onChange={handleFileChange}
          data-testid="input-file-upload"
        />
        <label htmlFor="file-upload" className="cursor-pointer">
          {file ? (
            <div className="flex items-center justify-center gap-2">
              <FileText className="w-8 h-8 text-primary" />
              <span className="font-medium">{file.name}</span>
            </div>
          ) : (
            <>
              <Upload className="w-10 h-10 mx-auto text-muted-foreground mb-2" />
              <p className="text-sm text-muted-foreground">
                Click to select a file or drag and drop
              </p>
            </>
          )}
        </label>
      </div>
      <Button 
        onClick={handleUpload} 
        disabled={!file}
        className="w-full"
        data-testid="button-upload-submit"
      >
        Upload File
      </Button>
    </div>
  );
}

// Form Task Component
function FormTask({ onComplete }: { onComplete: (success: boolean) => void }) {
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    studentId: ""
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const isValid = formData.firstName && formData.lastName && formData.studentId;
    onComplete(isValid);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="firstName">First Name</Label>
          <Input
            id="firstName"
            value={formData.firstName}
            onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
            placeholder="Enter first name"
            data-testid="input-first-name"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="lastName">Last Name</Label>
          <Input
            id="lastName"
            value={formData.lastName}
            onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
            placeholder="Enter last name"
            data-testid="input-last-name"
          />
        </div>
      </div>
      <div className="space-y-2">
        <Label htmlFor="studentId">Student ID</Label>
        <Input
          id="studentId"
          value={formData.studentId}
          onChange={(e) => setFormData({ ...formData, studentId: e.target.value })}
          placeholder="Enter your student ID"
          data-testid="input-student-id"
        />
      </div>
      <Button type="submit" className="w-full" data-testid="button-form-submit">
        Submit Form
      </Button>
    </form>
  );
}

// Navigate Task Component
function NavigateTask({ onComplete }: { onComplete: (success: boolean) => void }) {
  const [expanded, setExpanded] = useState<string | null>(null);

  const menuItems = [
    { id: "home", label: "Home", icon: BookOpen },
    { id: "assignments", label: "Assignments", icon: FileText, isTarget: true },
    { id: "grades", label: "Grades", icon: Settings },
    { id: "profile", label: "Profile", icon: User },
    { id: "help", label: "Help", icon: HelpCircle },
  ];

  const handleClick = (itemId: string, isTarget: boolean) => {
    if (isTarget) {
      onComplete(true);
    } else {
      setExpanded(itemId);
      setTimeout(() => setExpanded(null), 500);
    }
  };

  return (
    <div className="rounded-lg border bg-muted/30">
      {/* Simulated LMS Header */}
      <div className="p-3 border-b flex items-center gap-2">
        <div className="w-8 h-8 rounded bg-primary/20 flex items-center justify-center">
          <BookOpen className="w-4 h-4 text-primary" />
        </div>
        <span className="font-medium text-sm">Campus LMS</span>
      </div>
      
      {/* Navigation Menu */}
      <nav className="p-2">
        {menuItems.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              onClick={() => handleClick(item.id, !!item.isTarget)}
              className={cn(
                "w-full flex items-center gap-3 px-3 py-2 rounded-md text-sm transition-colors hover-elevate",
                expanded === item.id && !item.isTarget && "bg-red-500/10 text-red-600"
              )}
              data-testid={`nav-item-${item.id}`}
            >
              <Icon className="w-4 h-4" />
              <span>{item.label}</span>
              <ChevronRight className="w-4 h-4 ml-auto opacity-50" />
            </button>
          );
        })}
      </nav>

      <div className="p-3 text-xs text-muted-foreground text-center border-t">
        Click on the correct menu item to complete this task
      </div>
    </div>
  );
}

// Email Task Component
function EmailTask({ onComplete }: { onComplete: (success: boolean) => void }) {
  const [clicked, setClicked] = useState(false);

  const handleInboxClick = () => {
    setClicked(true);
    setTimeout(() => onComplete(true), 300);
  };

  return (
    <div className="rounded-lg border bg-muted/30">
      {/* Email Header */}
      <div className="p-3 border-b flex items-center gap-2">
        <Mail className="w-5 h-5 text-primary" />
        <span className="font-medium text-sm">Campus Email</span>
      </div>

      {/* Email Sidebar */}
      <div className="grid grid-cols-4">
        <div className="border-r p-2 space-y-1">
          <button
            onClick={handleInboxClick}
            className={cn(
              "w-full flex items-center gap-2 px-2 py-1.5 rounded text-sm transition-all hover-elevate",
              clicked && "bg-primary/10 text-primary"
            )}
            data-testid="button-inbox"
          >
            <Mail className="w-4 h-4" />
            <span>Inbox</span>
            <Badge variant="secondary" className="ml-auto text-xs">3</Badge>
          </button>
          <button className="w-full flex items-center gap-2 px-2 py-1.5 rounded text-sm text-muted-foreground">
            <FileText className="w-4 h-4" />
            <span>Drafts</span>
          </button>
          <button className="w-full flex items-center gap-2 px-2 py-1.5 rounded text-sm text-muted-foreground">
            <Folder className="w-4 h-4" />
            <span>Sent</span>
          </button>
        </div>

        {/* Email Preview */}
        <div className="col-span-3 p-4">
          <div className="text-center text-muted-foreground py-8">
            <Mail className="w-12 h-12 mx-auto mb-2 opacity-30" />
            <p className="text-sm">Click on Inbox to view your messages</p>
          </div>
        </div>
      </div>
    </div>
  );
}

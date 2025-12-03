import { Switch, Route, useLocation } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider } from "@/components/theme-provider";
import { ThemeToggle } from "@/components/theme-toggle";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/app-sidebar";

import HomePage from "@/pages/home";
import DiagnosticPage from "@/pages/diagnostic";
import DashboardPage from "@/pages/dashboard";
import CohortsPage from "@/pages/cohorts";
import StudentsPage from "@/pages/students";
import FlaggedPage from "@/pages/flagged";
import AnalyticsPage from "@/pages/analytics";
import ExportPage from "@/pages/export";
import NotFound from "@/pages/not-found";

function StudentRouter() {
  return (
    <Switch>
      <Route path="/" component={HomePage} />
      <Route path="/diagnostic" component={DiagnosticPage} />
      <Route component={NotFound} />
    </Switch>
  );
}

function CoachRouter() {
  return (
    <Switch>
      <Route path="/dashboard" component={DashboardPage} />
      <Route path="/cohorts" component={CohortsPage} />
      <Route path="/students" component={StudentsPage} />
      <Route path="/flagged" component={FlaggedPage} />
      <Route path="/analytics" component={AnalyticsPage} />
      <Route path="/export" component={ExportPage} />
      <Route path="/sessions" component={DashboardPage} />
      <Route path="/settings" component={DashboardPage} />
      <Route component={NotFound} />
    </Switch>
  );
}

function AppContent() {
  const [location] = useLocation();
  
  const isCoachRoute = location.startsWith('/dashboard') || 
                       location.startsWith('/cohorts') ||
                       location.startsWith('/students') ||
                       location.startsWith('/flagged') ||
                       location.startsWith('/analytics') ||
                       location.startsWith('/export') ||
                       location.startsWith('/sessions') ||
                       location.startsWith('/settings');

  if (isCoachRoute) {
    const style = {
      "--sidebar-width": "16rem",
      "--sidebar-width-icon": "3rem",
    };

    return (
      <SidebarProvider style={style as React.CSSProperties}>
        <div className="flex h-screen w-full">
          <AppSidebar flaggedCount={3} />
          <div className="flex flex-col flex-1 overflow-hidden">
            <header className="flex items-center justify-between gap-2 px-4 py-3 border-b shrink-0">
              <SidebarTrigger data-testid="button-sidebar-toggle" />
              <ThemeToggle />
            </header>
            <main className="flex-1 overflow-auto p-6">
              <CoachRouter />
            </main>
          </div>
        </div>
      </SidebarProvider>
    );
  }

  return <StudentRouter />;
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider defaultTheme="light" storageKey="ardra-ui-theme">
        <TooltipProvider>
          <AppContent />
          <Toaster />
        </TooltipProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;

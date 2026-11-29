import React, { useState, useEffect } from "react";
import { Sidebar } from "./components/layout/Sidebar";
import { Header } from "./components/layout/Header";
import { NavigationTab } from "./types";
import { AuthProvider } from "./context/AuthContext";
import { WorkspaceProvider } from "./context/WorkspaceContext";
import { AuthModal } from "./components/auth/AuthModal";

import { LandingPage } from "./pages/LandingPage";
import { OverviewPage } from "./pages/OverviewPage";
import { ResumeIntelligencePage } from "./pages/ResumeIntelligencePage";
import { AgentWorkspacePage } from "./pages/AgentWorkspacePage";
import { KnowledgeBasePage } from "./pages/KnowledgeBasePage";
import { CareerIntelligencePage } from "./pages/CareerIntelligencePage";
import { RecruitmentEvidencePage } from "./pages/RecruitmentEvidencePage";
import { InterviewStudioPage } from "./pages/InterviewStudioPage";
import { MarketAnalyticsPage } from "./pages/MarketAnalyticsPage";
import { AIEvaluationPage } from "./pages/AIEvaluationPage";
import { ReportsPage } from "./pages/ReportsPage";
import { HelpGuidePage } from "./pages/HelpGuidePage";
import { SettingsPage } from "./pages/SettingsPage";

export const pathToTab = (pathname: string): NavigationTab => {
  const clean = pathname.replace(/^\/+|\/+$/g, "").toLowerCase();

  if (!clean || clean === "landing") return "landing";
  if (clean === "workspace" || clean === "overview" || clean === "workspace/overview") return "overview";
  if (clean === "resumes" || clean === "workspace/resumes") return "resumes";
  if (clean === "agent" || clean === "workspace/agent") return "agent";
  if (clean === "knowledge" || clean === "workspace/knowledge") return "knowledge";
  if (clean === "career" || clean === "workspace/career") return "career";
  if (clean === "recruitment" || clean === "workspace/recruitment") return "recruitment";
  if (clean === "interview" || clean === "workspace/interview") return "interview";
  if (clean === "analytics" || clean === "workspace/analytics") return "analytics";
  if (clean === "evaluation" || clean === "workspace/evaluation") return "evaluation";
  if (clean === "reports" || clean === "workspace/reports") return "reports";
  if (clean === "guide" || clean === "workspace/guide") return "guide";
  if (clean === "settings" || clean === "workspace/settings") return "settings";

  // Check URL hash fallback
  if (typeof window !== "undefined" && window.location.hash) {
    const hash = window.location.hash.replace(/^#\/?/, "").toLowerCase();
    const validTabs: NavigationTab[] = [
      "landing", "overview", "resumes", "agent", "knowledge",
      "career", "recruitment", "interview", "analytics",
      "evaluation", "reports", "guide", "settings",
    ];
    if (validTabs.includes(hash as NavigationTab)) {
      return hash as NavigationTab;
    }
  }

  return "landing";
};

export const tabToPath = (tab: NavigationTab): string => {
  if (tab === "landing") return "/";
  return `/${tab}`;
};

const MainContent: React.FC = () => {
  const [currentTab, setCurrentTab] = useState<NavigationTab>(() => {
    return typeof window !== "undefined" ? pathToTab(window.location.pathname) : "landing";
  });
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [authModalMode, setAuthModalMode] = useState<"signin" | "signup" | null>(null);

  // Sync route on browser forward / back navigation
  useEffect(() => {
    const handlePopState = () => {
      const tab = pathToTab(window.location.pathname);
      setCurrentTab(tab);
    };

    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  const handleSelectTab = (tab: NavigationTab) => {
    setCurrentTab(tab);
    const targetPath = tabToPath(tab);
    if (window.location.pathname !== targetPath) {
      window.history.pushState({ tab }, "", targetPath);
    }
  };

  const renderActivePage = () => {
    switch (currentTab) {
      case "landing":
        return (
          <LandingPage
            onOpenWorkspace={() => handleSelectTab("overview")}
            onExploreTab={(tab) => handleSelectTab(tab)}
            onOpenAuth={(mode) => setAuthModalMode(mode)}
          />
        );
      case "overview":
        return <OverviewPage onNavigate={(tab) => handleSelectTab(tab)} />;
      case "resumes":
        return <ResumeIntelligencePage onNavigate={(tab) => handleSelectTab(tab)} />;
      case "agent":
        return <AgentWorkspacePage />;
      case "knowledge":
        return <KnowledgeBasePage />;
      case "career":
        return <CareerIntelligencePage />;
      case "recruitment":
        return <RecruitmentEvidencePage />;
      case "interview":
        return <InterviewStudioPage />;
      case "analytics":
        return <MarketAnalyticsPage />;
      case "evaluation":
        return <AIEvaluationPage />;
      case "reports":
        return <ReportsPage />;
      case "guide":
        return <HelpGuidePage onNavigate={(tab) => handleSelectTab(tab)} />;
      case "settings":
        return <SettingsPage />;
      default:
        return <OverviewPage onNavigate={(tab) => handleSelectTab(tab)} />;
    }
  };

  // Standalone full-width Landing Page layout
  if (currentTab === "landing") {
    return (
      <div className="min-h-screen w-full bg-background overflow-y-auto">
        <LandingPage
          onOpenWorkspace={() => handleSelectTab("overview")}
          onExploreTab={(tab) => handleSelectTab(tab)}
          onOpenAuth={(mode) => setAuthModalMode(mode)}
        />
        {authModalMode && (
          <AuthModal
            isOpen={!!authModalMode}
            initialMode={authModalMode}
            onClose={() => setAuthModalMode(null)}
          />
        )}
      </div>
    );
  }

  // Workspace Layout with collapsible Sidebar and Header
  return (
    <div className="flex h-screen w-screen overflow-hidden bg-background">
      {/* Sidebar */}
      <Sidebar
        currentTab={currentTab}
        onSelectTab={handleSelectTab}
        isCollapsed={isSidebarCollapsed}
        onToggleCollapse={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
      />

      {/* Main View Area */}
      <div className="flex-1 flex flex-col h-full overflow-hidden">
        <Header currentTab={currentTab} onSelectTab={handleSelectTab} />

        {/* Scrollable Content Body */}
        <main className="flex-1 overflow-y-auto bg-background">
          {renderActivePage()}
        </main>
      </div>

      {/* Global Auth Modal */}
      {authModalMode && (
        <AuthModal
          isOpen={!!authModalMode}
          initialMode={authModalMode}
          onClose={() => setAuthModalMode(null)}
        />
      )}
    </div>
  );
};

export const App: React.FC = () => {
  return (
    <AuthProvider>
      <WorkspaceProvider>
        <MainContent />
      </WorkspaceProvider>
    </AuthProvider>
  );
};

export default App;

import React, { useState } from "react";
import { Sidebar } from "./components/layout/Sidebar";
import { Header } from "./components/layout/Header";
import { NavigationTab } from "./types";
import { AuthProvider, useAuth } from "./context/AuthContext";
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

const MainContent: React.FC = () => {
  const [currentTab, setCurrentTab] = useState<NavigationTab>("landing");
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [authModalMode, setAuthModalMode] = useState<"signin" | "signup" | null>(null);

  const renderActivePage = () => {
    switch (currentTab) {
      case "landing":
        return (
          <LandingPage
            onOpenWorkspace={() => setCurrentTab("overview")}
            onExploreTab={(tab) => setCurrentTab(tab)}
            onOpenAuth={(mode) => setAuthModalMode(mode)}
          />
        );
      case "overview":
        return <OverviewPage onNavigate={(tab) => setCurrentTab(tab)} />;
      case "resumes":
        return <ResumeIntelligencePage onNavigate={(tab) => setCurrentTab(tab)} />;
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
        return <HelpGuidePage onNavigate={(tab) => setCurrentTab(tab)} />;
      case "settings":
        return <SettingsPage />;
      default:
        return <OverviewPage onNavigate={(tab) => setCurrentTab(tab)} />;
    }
  };

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-background">
      {/* Sidebar */}
      <Sidebar
        currentTab={currentTab}
        onSelectTab={setCurrentTab}
        isCollapsed={isSidebarCollapsed}
        onToggleCollapse={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
      />

      {/* Main View Area */}
      <div className="flex-1 flex flex-col h-full overflow-hidden">
        <Header currentTab={currentTab} onSelectTab={setCurrentTab} />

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

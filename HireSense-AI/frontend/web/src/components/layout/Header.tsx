import React, { useEffect, useState } from "react";
import { NavigationTab } from "../../types";
import { Sparkles, Database, ShieldCheck, LogIn, LogOut, User, ChevronDown, BookOpen } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { AuthModal } from "../auth/AuthModal";

interface HeaderProps {
  currentTab: NavigationTab;
  onSelectTab: (tab: NavigationTab) => void;
}

export const Header: React.FC<HeaderProps> = ({ currentTab, onSelectTab }) => {
  const { user, activeWorkspace, workspaces, isAuthenticated, signout, setActiveWorkspace } = useAuth();
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [showWorkspaceMenu, setShowWorkspaceMenu] = useState(false);

  useEffect(() => {
    // Enforce light theme as required by enterprise design system
    document.documentElement.classList.remove("dark");
    localStorage.removeItem("talentverity_theme");
  }, []);

  const tabTitles: Record<NavigationTab, { title: string; subtitle: string }> = {
    landing: { title: "Product Overview", subtitle: "Intelligence grounded in evidence" },
    overview: { title: "Intelligence Overview", subtitle: "Workspace activity and verified pipeline metrics" },
    resumes: { title: "Resume Intelligence", subtitle: "Three-stage requirement-to-evidence analysis" },
    agent: { title: "Agent Workspace", subtitle: "Contextual document intelligence with verifiable citations" },
    knowledge: { title: "Knowledge Base", subtitle: "Persistent workspace documents and versioned indexes" },
    career: { title: "Career Intelligence", subtitle: "Opportunity discovery and verified skill roadmap" },
    recruitment: { title: "Recruitment Evidence", subtitle: "Neutral candidate requirement matrix for human review" },
    interview: { title: "Interview Studio", subtitle: "Targeted technical questions grounded in candidate projects" },
    analytics: { title: "Market Analytics", subtitle: "Sample-based skill demand, distributions, and trends" },
    evaluation: { title: "AI Evaluation Dashboard", subtitle: "Reproducible RAG benchmarks, precision, and latency metrics" },
    reports: { title: "Reporting Engine", subtitle: "Exportable compliance, audit, and career reports" },
    guide: { title: "Documentation & User Guide", subtitle: "Interactive onboarding, module walkthroughs, and troubleshooting" },
    settings: { title: "Platform Settings", subtitle: "Workspace configuration and account settings" },
  };

  const currentInfo = tabTitles[currentTab] || { title: "Workspace", subtitle: "Verified document intelligence" };

  return (
    <>
      <header className="h-16 bg-surface border-b border-border px-6 flex items-center justify-between shrink-0">
        {/* Title & Breadcrumbs */}
        <div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => onSelectTab("landing")}
              className="text-xs font-medium text-text-muted hover:text-primary uppercase tracking-wider transition-colors cursor-pointer"
              title="Return to Landing Page"
            >
              TalentVerity
            </button>
            <span className="text-xs text-text-muted">/</span>
            <h1 className="text-base font-semibold text-text-primary tracking-tight">{currentInfo.title}</h1>
          </div>
          <p className="text-xs text-text-secondary">{currentInfo.subtitle}</p>
        </div>

        {/* Header Actions */}
        <div className="flex items-center gap-3">
          {/* Workspace Selector */}
          <div className="relative">
            <button
              onClick={() => setShowWorkspaceMenu(!showWorkspaceMenu)}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-surface-muted hover:bg-surface border border-border rounded-lg text-xs font-medium text-text-primary transition-colors"
            >
              <Database className="w-3.5 h-3.5 text-secondary" />
              <span>{activeWorkspace ? activeWorkspace.name : "Default Workspace"}</span>
              <span className="w-1.5 h-1.5 rounded-full bg-success ml-1"></span>
              {workspaces.length > 1 && <ChevronDown className="w-3 h-3 text-text-muted ml-0.5" />}
            </button>

            {showWorkspaceMenu && workspaces.length > 1 && (
              <div className="absolute right-0 mt-1 w-48 bg-surface rounded-lg border border-border shadow-md py-1 z-50">
                <div className="px-3 py-1 text-[10px] font-bold text-text-muted uppercase">Your Workspaces</div>
                {workspaces.map((w) => (
                  <button
                    key={w.id}
                    onClick={() => {
                      setActiveWorkspace(w);
                      setShowWorkspaceMenu(false);
                    }}
                    className={`w-full text-left px-3 py-1.5 text-xs flex items-center justify-between hover:bg-surface-muted transition-colors ${
                      activeWorkspace?.id === w.id ? "text-primary font-bold bg-selected" : "text-text-primary"
                    }`}
                  >
                    <span className="truncate">{w.name}</span>
                    {w.is_default && <span className="text-[10px] text-text-muted">Default</span>}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Action: Help & Guide */}
          <button
            onClick={() => onSelectTab("guide")}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-surface-muted hover:bg-surface text-text-primary border border-border rounded-lg text-xs font-semibold transition-colors"
            title="Open User Guide & Onboarding"
          >
            <BookOpen className="w-3.5 h-3.5 text-secondary" />
            <span className="hidden sm:inline">Guide</span>
          </button>

          {/* Action: Open Agent */}
          <button
            onClick={() => onSelectTab("agent")}
            className="flex items-center gap-1.5 px-3.5 py-1.5 bg-primary hover:bg-primary-hover text-white text-xs font-semibold rounded-lg shadow-xs transition-colors"
          >
            <Sparkles className="w-3.5 h-3.5 text-yellow-300" />
            <span>Ask Agent</span>
          </button>

          {/* User Account / Sign In */}
          {isAuthenticated && user ? (
            <div className="flex items-center gap-2 pl-2 border-l border-border">
              <div
                onClick={() => onSelectTab("settings")}
                className="flex items-center gap-1.5 px-2 py-1 rounded-lg hover:bg-surface-muted cursor-pointer transition-colors"
                title={`Signed in as ${user.email}`}
              >
                <div className="w-6 h-6 rounded-full bg-secondary text-white flex items-center justify-center font-bold text-[10px]">
                  {user.full_name.charAt(0).toUpperCase()}
                </div>
                <span className="hidden md:inline text-xs font-semibold text-text-primary max-w-[120px] truncate">
                  {user.full_name}
                </span>
              </div>
              <button
                onClick={signout}
                className="p-1.5 text-text-muted hover:text-error rounded-lg hover:bg-surface-muted transition-colors"
                title="Sign Out"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <button
              onClick={() => setIsAuthModalOpen(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-surface hover:bg-surface-muted text-text-primary border border-border text-xs font-semibold rounded-lg transition-colors"
            >
              <LogIn className="w-3.5 h-3.5 text-secondary" />
              <span>Sign In</span>
            </button>
          )}

          {/* Verification Status Badge */}
          <div className="hidden lg:flex items-center gap-1 px-2.5 py-1 bg-selected text-secondary border border-secondary/20 rounded-lg text-[11px] font-semibold">
            <ShieldCheck className="w-3.5 h-3.5 text-success" />
            <span>Evidence Grounded</span>
          </div>
        </div>
      </header>

      {/* Authentication Modal */}
      <AuthModal isOpen={isAuthModalOpen} onClose={() => setIsAuthModalOpen(false)} />
    </>
  );
};

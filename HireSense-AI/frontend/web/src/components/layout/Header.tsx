import React from "react";
import { NavigationTab } from "../../types";
import { Sparkles, Database, ExternalLink, ShieldCheck } from "lucide-react";

interface HeaderProps {
  currentTab: NavigationTab;
  onSelectTab: (tab: NavigationTab) => void;
}

export const Header: React.FC<HeaderProps> = ({ currentTab, onSelectTab }) => {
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
    settings: { title: "Platform Settings", subtitle: "Workspace configuration and model routing" },
  };

  const currentInfo = tabTitles[currentTab] || { title: "Workspace", subtitle: "Verified document intelligence" };

  return (
    <header className="h-16 bg-surface border-b border-border px-6 flex items-center justify-between shrink-0">
      {/* Title & Breadcrumbs */}
      <div>
        <div className="flex items-center gap-2">
          <span className="text-xs font-medium text-text-muted uppercase tracking-wider">TalentVerity</span>
          <span className="text-xs text-text-muted">/</span>
          <h1 className="text-base font-semibold text-text-primary tracking-tight">{currentInfo.title}</h1>
        </div>
        <p className="text-xs text-text-secondary">{currentInfo.subtitle}</p>
      </div>

      {/* Header Actions */}
      <div className="flex items-center gap-3">
        {/* Workspace Selector */}
        <div className="flex items-center gap-1.5 px-3 py-1.5 bg-surface-muted border border-border rounded-lg text-xs font-medium text-text-primary">
          <Database className="w-3.5 h-3.5 text-secondary" />
          <span>Default Workspace</span>
          <span className="w-1.5 h-1.5 rounded-full bg-success ml-1"></span>
        </div>

        {/* Action: Open Agent */}
        <button
          onClick={() => onSelectTab("agent")}
          className="flex items-center gap-1.5 px-3.5 py-1.5 bg-primary hover:bg-primary-hover text-white text-xs font-semibold rounded-lg shadow-sm transition-colors"
        >
          <Sparkles className="w-3.5 h-3.5 text-yellow-300" />
          <span>Ask Agent</span>
        </button>

        {/* Verification Status Badge */}
        <div className="flex items-center gap-1 px-2.5 py-1 bg-selected text-secondary border border-secondary/20 rounded-lg text-[11px] font-semibold">
          <ShieldCheck className="w-3.5 h-3.5 text-success" />
          <span>Evidence Grounded</span>
        </div>
      </div>
    </header>
  );
};

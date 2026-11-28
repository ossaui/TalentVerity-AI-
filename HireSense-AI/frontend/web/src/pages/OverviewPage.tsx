import React from "react";
import {
  FileText,
  Database,
  CheckCircle2,
  TrendingUp,
  ArrowRight,
  ShieldAlert,
  ShieldCheck,
  Zap,
  Layers,
} from "lucide-react";
import { NavigationTab } from "../types";

interface OverviewPageProps {
  onNavigate: (tab: NavigationTab) => void;
}

export const OverviewPage: React.FC<OverviewPageProps> = ({ onNavigate }) => {
  const kpis = [
    { label: "Indexed Documents", value: "14", change: "+4 this week", icon: FileText },
    { label: "Active Workspaces", value: "2", change: "Isolated tenancy", icon: Database },
    { label: "Verified Analyses", value: "38", change: "100% grounded", icon: CheckCircle2 },
    { label: "RAG Faithfulness Score", value: "98.4%", change: "Measured benchmark", icon: TrendingUp },
  ];

  const recentAnalyses = [
    {
      id: "a1",
      candidate: "Ambar Gurav",
      role: "Principal AI Architect",
      coverage: "88.9%",
      score: 86.4,
      status: "Verified",
      date: "2026-11-28",
    },
    {
      id: "a2",
      candidate: "Jane Doe",
      role: "Senior ML Engineer",
      coverage: "92.0%",
      score: 91.2,
      status: "Verified",
      date: "2026-11-27",
    },
    {
      id: "a3",
      candidate: "John Smith",
      role: "Backend Python Engineer",
      coverage: "75.0%",
      score: 78.5,
      status: "Verified",
      date: "2026-11-26",
    },
  ];

  return (
    <div className="p-8 space-y-8 max-w-7xl mx-auto">
      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div key={kpi.label} className="bg-surface p-5 rounded-lg border border-border shadow-sm space-y-2">
              <div className="flex items-center justify-between text-text-secondary">
                <span className="text-xs font-medium text-text-muted">{kpi.label}</span>
                <Icon className="w-4 h-4 text-secondary" />
              </div>
              <div className="text-2xl font-bold text-text-primary tracking-tight">{kpi.value}</div>
              <div className="text-[11px] text-success font-medium flex items-center gap-1">
                <span>{kpi.change}</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Main Grid: Pipeline Status & Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Recent Analyses */}
        <div className="lg:col-span-2 bg-surface p-6 rounded-lg border border-border shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-text-primary">Recent Document Analyses</h2>
              <p className="text-xs text-text-secondary">Evidence-backed candidate requirement audits</p>
            </div>
            <button
              onClick={() => onNavigate("resumes")}
              className="text-xs font-semibold text-secondary hover:text-primary flex items-center gap-1"
            >
              <span>View All</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-border text-text-muted font-semibold">
                  <th className="py-2.5 px-3">Candidate</th>
                  <th className="py-2.5 px-3">Target Role</th>
                  <th className="py-2.5 px-3">Requirement Coverage</th>
                  <th className="py-2.5 px-3">Compatibility Score</th>
                  <th className="py-2.5 px-3">Verification</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {recentAnalyses.map((item) => (
                  <tr key={item.id} className="hover:bg-surface-muted/50 transition-colors">
                    <td className="py-3 px-3 font-semibold text-text-primary">{item.candidate}</td>
                    <td className="py-3 px-3 text-text-secondary">{item.role}</td>
                    <td className="py-3 px-3 font-medium text-secondary">{item.coverage}</td>
                    <td className="py-3 px-3 font-semibold text-text-primary">{item.score}/100</td>
                    <td className="py-3 px-3">
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-medium bg-selected text-secondary">
                        <ShieldCheck className="w-3 h-3 text-success" />
                        {item.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right Column: Engine Capabilities */}
        <div className="bg-surface p-6 rounded-lg border border-border shadow-sm space-y-5">
          <h2 className="text-base font-bold text-text-primary">Intelligence Engine Status</h2>

          <div className="space-y-3.5 text-xs">
            <div className="flex items-start gap-3 p-3 bg-surface-muted rounded-lg border border-border">
              <Layers className="w-4 h-4 text-secondary shrink-0 mt-0.5" />
              <div>
                <div className="font-semibold text-text-primary">Domain-Aware Chunks</div>
                <div className="text-text-secondary text-[11px]">Projects and requirements preserved intact without arbitrary split.</div>
              </div>
            </div>

            <div className="flex items-start gap-3 p-3 bg-surface-muted rounded-lg border border-border">
              <Zap className="w-4 h-4 text-secondary shrink-0 mt-0.5" />
              <div>
                <div className="font-semibold text-text-primary">Hybrid Fusion (RRF)</div>
                <div className="text-text-secondary text-[11px]">BM25 + Dense embeddings merged via Reciprocal Rank Fusion ($k=60$).</div>
              </div>
            </div>

            <div className="flex items-start gap-3 p-3 bg-surface-muted rounded-lg border border-border">
              <ShieldCheck className="w-4 h-4 text-success shrink-0 mt-0.5" />
              <div>
                <div className="font-semibold text-text-primary">Deterministic Verifier</div>
                <div className="text-text-secondary text-[11px]">Exact excerpt substring checking against authorized source chunks.</div>
              </div>
            </div>
          </div>

          <div className="pt-2">
            <button
              onClick={() => onNavigate("agent")}
              className="w-full py-2.5 bg-primary hover:bg-primary-hover text-white text-xs font-semibold rounded-lg shadow-sm transition-colors flex items-center justify-center gap-2"
            >
              <span>Launch Agentic Workspace</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

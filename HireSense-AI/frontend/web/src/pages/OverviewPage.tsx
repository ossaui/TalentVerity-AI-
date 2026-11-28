import React, { useEffect, useState } from "react";
import {
  FileText,
  Database,
  CheckCircle2,
  TrendingUp,
  ArrowRight,
  Upload,
  Layers,
  Sparkles,
  ShieldCheck,
} from "lucide-react";
import { NavigationTab } from "../types";
import { useAuth } from "../context/AuthContext";

interface OverviewPageProps {
  onNavigate: (tab: NavigationTab) => void;
}

interface AnalyticsData {
  metrics: {
    total_documents: number;
    total_chunks: number;
    total_analyses: number;
    total_conversations: number;
    rag_faithfulness_pct: number;
  };
  recent_activity: Array<{
    id: string;
    action: string;
    details: string;
    timestamp: string;
  }>;
}

export const OverviewPage: React.FC<OverviewPageProps> = ({ onNavigate }) => {
  const { activeWorkspace, user } = useAuth();
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const wsId = activeWorkspace?.id || "default";
    setIsLoading(true);
    fetch(`/api/v2/workspaces/${wsId}/analytics`)
      .then((res) => (res.ok ? res.json() : Promise.reject()))
      .then((data) => {
        setAnalytics(data);
        setIsLoading(false);
      })
      .catch(() => {
        // Fallback default state
        setAnalytics({
          metrics: {
            total_documents: 0,
            total_chunks: 0,
            total_analyses: 0,
            total_conversations: 0,
            rag_faithfulness_pct: 0.0,
          },
          recent_activity: [],
        });
        setIsLoading(false);
      });
  }, [activeWorkspace?.id]);

  const metrics = analytics?.metrics || {
    total_documents: 0,
    total_chunks: 0,
    total_analyses: 0,
    total_conversations: 0,
    rag_faithfulness_pct: 0.0,
  };

  const kpis = [
    {
      label: "Indexed Documents",
      value: String(metrics.total_documents),
      change: metrics.total_documents > 0 ? "Workspace corpus" : "0 indexed",
      icon: FileText,
    },
    {
      label: "Document Chunks",
      value: String(metrics.total_chunks),
      change: metrics.total_chunks > 0 ? "Hybrid RRF indexed" : "Awaiting files",
      icon: Layers,
    },
    {
      label: "Verified Analyses",
      value: String(metrics.total_analyses),
      change: metrics.total_analyses > 0 ? "Deterministic matrix" : "No analyses yet",
      icon: CheckCircle2,
    },
    {
      label: "Tenancy Mode",
      value: "Isolated",
      change: activeWorkspace?.name || "Default Workspace",
      icon: Database,
    },
  ];

  return (
    <div className="p-8 space-y-8 max-w-7xl mx-auto">
      {/* Welcome Banner */}
      <div className="bg-surface p-6 rounded-xl border border-border shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-text-primary">
            Welcome{user?.full_name ? `, ${user.full_name.split(" ")[0]}` : ""} to TalentVerity AI
          </h2>
          <p className="text-xs text-text-secondary mt-0.5">
            Active workspace: <strong className="text-text-primary">{activeWorkspace?.name || "Default Workspace"}</strong>. All document chunks and retrieval indexes are strictly private.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => onNavigate("resumes")}
            className="flex items-center gap-1.5 px-4 py-2 bg-primary hover:bg-primary-hover text-white text-xs font-semibold rounded-lg shadow-xs transition-colors"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>Analyze Resumes</span>
          </button>
          <button
            onClick={() => onNavigate("knowledge")}
            className="flex items-center gap-1.5 px-4 py-2 bg-surface hover:bg-surface-muted text-text-primary border border-border text-xs font-semibold rounded-lg transition-colors"
          >
            <span>Knowledge Base</span>
          </button>
        </div>
      </div>

      {/* Dynamic KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map((kpi, idx) => {
          const Icon = kpi.icon;
          return (
            <div key={idx} className="bg-surface p-5 rounded-lg border border-border shadow-xs space-y-2">
              <div className="flex items-center justify-between text-text-secondary">
                <span className="text-xs font-medium">{kpi.label}</span>
                <div className="p-1.5 rounded-md bg-surface-muted text-secondary">
                  <Icon className="w-4 h-4" />
                </div>
              </div>
              <div className="text-2xl font-bold text-text-primary tracking-tight">{kpi.value}</div>
              <div className="text-[11px] text-text-muted">{kpi.change}</div>
            </div>
          );
        })}
      </div>

      {/* Main Workspace Body: Empty State or Activity List */}
      {metrics.total_documents === 0 ? (
        <div className="bg-surface p-12 rounded-xl border border-dashed border-border text-center max-w-2xl mx-auto space-y-4">
          <div className="w-12 h-12 rounded-xl bg-selected text-secondary flex items-center justify-center mx-auto">
            <Database className="w-6 h-6" />
          </div>
          <div className="space-y-1">
            <h3 className="text-base font-bold text-text-primary">Your Workspace Corpus is Empty</h3>
            <p className="text-xs text-text-secondary max-w-md mx-auto leading-relaxed">
              No developer records or mock candidates are loaded. Upload your first resume or job description to begin generating deterministic, citation-backed analyses.
            </p>
          </div>
          <div className="pt-2 flex items-center justify-center gap-3">
            <button
              onClick={() => onNavigate("resumes")}
              className="flex items-center gap-2 px-5 py-2.5 bg-primary hover:bg-primary-hover text-white text-xs font-semibold rounded-lg shadow-xs transition-colors"
            >
              <span>+ Upload First Resume</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => onNavigate("agent")}
              className="px-4 py-2.5 bg-surface hover:bg-surface-muted text-text-primary text-xs font-semibold rounded-lg border border-border transition-colors"
            >
              Explore Capabilities
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-surface p-6 rounded-lg border border-border shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-text-primary">Recent Workspace Activity</h3>
              <span className="text-[11px] text-text-muted">{analytics?.recent_activity.length || 0} events logged</span>
            </div>
            <div className="divide-y divide-border">
              {analytics?.recent_activity.map((act) => (
                <div key={act.id} className="py-3 flex items-start justify-between gap-4 text-xs">
                  <div>
                    <span className="font-semibold text-text-primary">{act.action}</span>
                    <p className="text-text-secondary text-[11px]">{act.details}</p>
                  </div>
                  <span className="text-[10px] text-text-muted shrink-0">
                    {new Date(act.timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-surface p-6 rounded-lg border border-border shadow-xs space-y-4">
            <h3 className="text-sm font-bold text-text-primary">Tenancy Verification</h3>
            <div className="p-3 bg-surface-muted rounded-lg text-xs space-y-2">
              <div className="flex items-center gap-1.5 font-semibold text-text-primary">
                <ShieldCheck className="w-4 h-4 text-success" />
                <span>Isolated Workspace</span>
              </div>
              <p className="text-[11px] text-text-secondary leading-relaxed">
                All document chunks, BM25 indices, and vector embeddings are cryptographically tagged to workspace ID <code className="font-mono text-[10px]">{activeWorkspace?.id}</code>.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

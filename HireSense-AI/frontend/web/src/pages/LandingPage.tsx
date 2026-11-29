import React from "react";
import {
  ArrowRight,
  FileCheck,
  Layers,
  ShieldCheck,
  UserCheck,
  FileText,
  Bot,
  HelpCircle,
  BarChart3,
  Users,
  CheckCircle2,
  Sparkles,
} from "lucide-react";
import { NavigationTab } from "../types";
import { useAuth } from "../context/AuthContext";

interface LandingPageProps {
  onOpenWorkspace: () => void;
  onExploreTab: (tab: NavigationTab) => void;
  onOpenAuth?: (mode: "signin" | "signup") => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({
  onOpenWorkspace,
  onExploreTab,
  onOpenAuth,
}) => {
  const { user, isAuthenticated, activeWorkspace } = useAuth();

  const capabilities = [
    {
      id: "resumes" as NavigationTab,
      title: "Resume Intelligence",
      description: "Three-stage deterministic qualification matrix, ATS score, and resume version comparisons.",
      icon: FileText,
      badge: "Stage 1-3 RAG",
    },
    {
      id: "agent" as NavigationTab,
      title: "Agent Workspace",
      description: "Interactive multi-turn document intelligence with verifiable substring citations and page offsets.",
      icon: Bot,
      badge: "Hybrid Search",
    },
    {
      id: "interview" as NavigationTab,
      title: "Interview Studio",
      description: "Targeted technical questions grounded directly in candidate resume projects and documented claims.",
      icon: HelpCircle,
      badge: "Evidence-Based",
    },
    {
      id: "analytics" as NavigationTab,
      title: "Market Analytics",
      description: "Empirical labor market skill demand frequencies, salary distributions, and supply metrics.",
      icon: BarChart3,
      badge: "Empirical Data",
    },
    {
      id: "recruitment" as NavigationTab,
      title: "Recruitment Evidence",
      description: "Neutral candidate requirement matrix for human review without automated rejection.",
      icon: Users,
      badge: "Human-in-the-Loop",
    },
    {
      id: "evaluation" as NavigationTab,
      title: "AI Evaluation Benchmark",
      description: "Reproducible evaluation metrics: precision@5, recall@5, MRR, NDCG, and citation accuracy.",
      icon: CheckCircle2,
      badge: "Benchmark Suite",
    },
  ];

  return (
    <div className="bg-background min-h-screen py-10 px-6 max-w-5xl mx-auto space-y-16">
      {/* Top Minimal Navigation Bar */}
      <nav className="flex items-center justify-between border-b border-border pb-4">
        <div
          className="flex items-center gap-2 cursor-pointer"
          onClick={() => onExploreTab("landing")}
        >
          <div className="w-8 h-8 rounded-lg bg-primary text-white flex items-center justify-center font-bold text-sm tracking-wider">
            TV
          </div>
          <span className="font-extrabold text-base text-primary tracking-tight">TalentVerity AI</span>
        </div>

        <div className="flex items-center gap-4 text-xs font-semibold text-text-secondary">
          <button
            onClick={() => onExploreTab("resumes")}
            className="hover:text-primary transition-colors hidden sm:inline"
          >
            Capabilities
          </button>
          <button
            onClick={() => onExploreTab("guide")}
            className="hover:text-primary transition-colors hidden sm:inline"
          >
            User Guide
          </button>

          {isAuthenticated && user ? (
            <div className="flex items-center gap-3">
              <span className="text-text-primary hidden md:inline font-medium">
                {user.full_name}
              </span>
              <button
                onClick={onOpenWorkspace}
                className="flex items-center gap-1.5 px-3.5 py-1.5 bg-primary hover:bg-primary-hover text-white rounded-lg transition-colors font-medium shadow-xs"
              >
                <span>Enter Workspace</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-3">
              <button
                onClick={() => (onOpenAuth ? onOpenAuth("signin") : onOpenWorkspace())}
                className="hover:text-primary transition-colors px-2 py-1"
              >
                Sign in
              </button>
              <button
                onClick={() => (onOpenAuth ? onOpenAuth("signup") : onOpenWorkspace())}
                className="px-3.5 py-1.5 bg-primary hover:bg-primary-hover text-white rounded-lg transition-colors font-medium"
              >
                Create account
              </button>
            </div>
          )}
        </div>
      </nav>

      {/* Hero Section */}
      <div className="text-center space-y-6 pt-2 max-w-3xl mx-auto">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-selected border border-secondary/20 text-xs font-semibold text-secondary">
          <Sparkles className="w-3.5 h-3.5 text-secondary" />
          <span>Deterministic Hybrid RAG & Verification Architecture</span>
        </div>

        <h1 className="text-4xl md:text-5xl font-extrabold text-primary tracking-tight leading-tight">
          Intelligence grounded in evidence.
        </h1>

        <p className="text-base md:text-lg text-text-secondary max-w-2xl mx-auto leading-relaxed">
          Understand talent, discover opportunities and make informed decisions with evidence-grounded AI.
        </p>

        <div className="flex items-center justify-center gap-4 pt-3">
          <button
            onClick={onOpenWorkspace}
            className="flex items-center gap-2 px-6 py-3 bg-primary hover:bg-primary-hover text-white text-sm font-semibold rounded-lg shadow-sm transition-all"
          >
            <span>Open Workspace</span>
            <ArrowRight className="w-4 h-4" />
          </button>
          <button
            onClick={() => onExploreTab("resumes")}
            className="flex items-center gap-2 px-6 py-3 bg-surface hover:bg-surface-muted text-text-primary text-sm font-semibold rounded-lg border border-border transition-all"
          >
            <span>Explore Capabilities</span>
          </button>
        </div>
      </div>

      {/* Interactive Platform Capabilities Showcase */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-text-primary">Workspace Modules & Routes</h2>
            <p className="text-xs text-text-secondary">Jump directly into any authorized workspace module</p>
          </div>
          <button
            onClick={onOpenWorkspace}
            className="text-xs font-semibold text-secondary hover:underline flex items-center gap-1"
          >
            <span>View All in Workspace</span>
            <ArrowRight className="w-3 h-3" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {capabilities.map((cap) => {
            const Icon = cap.icon;
            return (
              <div
                key={cap.id}
                onClick={() => onExploreTab(cap.id)}
                className="bg-surface hover:bg-surface-muted/60 p-5 rounded-lg border border-border shadow-xs flex flex-col justify-between space-y-3 cursor-pointer transition-all group"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <div className="w-9 h-9 rounded-lg bg-selected text-secondary flex items-center justify-center font-bold">
                      <Icon className="w-4 h-4 text-secondary" />
                    </div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-text-muted px-2 py-0.5 rounded bg-surface-muted">
                      {cap.badge}
                    </span>
                  </div>
                  <h3 className="text-sm font-bold text-text-primary group-hover:text-secondary transition-colors">
                    {cap.title}
                  </h3>
                  <p className="text-xs text-text-secondary leading-relaxed">
                    {cap.description}
                  </p>
                </div>

                <div className="pt-2 border-t border-border flex items-center justify-between text-xs font-semibold text-secondary">
                  <span>Launch Module</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Core Principles & Differentiators Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-2">
        <div className="bg-surface p-6 rounded-lg border border-border shadow-xs space-y-3">
          <div className="w-10 h-10 rounded-lg bg-selected text-secondary flex items-center justify-center font-bold">
            <FileCheck className="w-5 h-5 text-secondary" />
          </div>
          <h2 className="text-base font-bold text-text-primary">Verifiable Source Grounding</h2>
          <p className="text-xs text-text-secondary leading-relaxed">
            Every qualification claim and interview question is cross-referenced with exact document offsets, page numbers, and SHA-256 content hashes.
          </p>
        </div>

        <div className="bg-surface p-6 rounded-lg border border-border shadow-xs space-y-3">
          <div className="w-10 h-10 rounded-lg bg-selected text-secondary flex items-center justify-center font-bold">
            <Layers className="w-5 h-5 text-secondary" />
          </div>
          <h2 className="text-base font-bold text-text-primary">Hybrid RAG & Domain Chunks</h2>
          <p className="text-xs text-text-secondary leading-relaxed">
            Combines BM25 lexical precision for technical tokens with dense semantic embeddings merged via Reciprocal Rank Fusion (RRF).
          </p>
        </div>

        <div className="bg-surface p-6 rounded-lg border border-border shadow-xs space-y-3">
          <div className="w-10 h-10 rounded-lg bg-selected text-secondary flex items-center justify-center font-bold">
            <ShieldCheck className="w-5 h-5 text-success" />
          </div>
          <h2 className="text-base font-bold text-text-primary">Human-in-the-Loop Ethics</h2>
          <p className="text-xs text-text-secondary leading-relaxed">
            Built strictly for human decision support. Never autonomously rejects applicants or infers protected personal attributes.
          </p>
        </div>
      </div>

      {/* Grounding Invariant Standard */}
      <div className="bg-surface p-8 rounded-lg border border-border shadow-xs space-y-4">
        <div className="flex items-center gap-2">
          <UserCheck className="w-5 h-5 text-secondary" />
          <h3 className="text-sm font-bold text-text-primary">Deterministic Evaluation Guarantee</h3>
        </div>
        <p className="text-xs text-text-secondary leading-relaxed">
          Generic language models hallucinate credentials and provide non-reproducible answers. TalentVerity enforces strict deterministic substring verification against authorized documents. No claim can be generated without verified source provenance.
        </p>
      </div>
    </div>
  );
};

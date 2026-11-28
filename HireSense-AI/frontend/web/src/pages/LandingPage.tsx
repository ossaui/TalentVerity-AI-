import React from "react";
import { ArrowRight, FileCheck, Layers, ShieldCheck, UserCheck } from "lucide-react";
import { NavigationTab } from "../types";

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
  return (
    <div className="bg-background min-h-full py-12 px-6 max-w-5xl mx-auto space-y-16">
      {/* Top Minimal Navigation Bar */}
      <nav className="flex items-center justify-between border-b border-border pb-4">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-primary text-white flex items-center justify-center font-bold text-sm tracking-wider">
            TV
          </div>
          <span className="font-extrabold text-base text-primary tracking-tight">TalentVerity AI</span>
        </div>

        <div className="flex items-center gap-6 text-xs font-semibold text-text-secondary">
          <button onClick={() => onExploreTab("resumes")} className="hover:text-primary transition-colors">
            Features
          </button>
          <button
            onClick={() => onOpenAuth ? onOpenAuth("signin") : onOpenWorkspace()}
            className="hover:text-primary transition-colors"
          >
            Sign in
          </button>
          <button
            onClick={() => onOpenAuth ? onOpenAuth("signup") : onOpenWorkspace()}
            className="px-3.5 py-1.5 bg-primary hover:bg-primary-hover text-white rounded-lg transition-colors font-medium"
          >
            Create account
          </button>
        </div>
      </nav>

      {/* Hero Section */}
      <div className="text-center space-y-6 pt-4 max-w-3xl mx-auto">
        <h1 className="text-4xl md:text-5xl font-extrabold text-primary tracking-tight leading-tight">
          Intelligence grounded in evidence.
        </h1>

        <p className="text-base md:text-lg text-text-secondary max-w-2xl mx-auto leading-relaxed">
          Understand talent, discover opportunities and make informed decisions with evidence-grounded AI.
        </p>

        <div className="flex items-center justify-center gap-4 pt-4">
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

      {/* Core Principles & Differentiators Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4">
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

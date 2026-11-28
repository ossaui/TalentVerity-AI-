import React from "react";
import { ShieldCheck, ArrowRight, Sparkles, Database, FileCheck, Layers, Cpu, Award } from "lucide-react";
import { NavigationTab } from "../types";

interface LandingPageProps {
  onOpenWorkspace: () => void;
  onExploreTab: (tab: NavigationTab) => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({ onOpenWorkspace, onExploreTab }) => {
  return (
    <div className="p-8 max-w-6xl mx-auto space-y-16">
      {/* Hero Section */}
      <div className="text-center space-y-6 pt-6">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-selected text-secondary text-xs font-semibold border border-secondary/20">
          <ShieldCheck className="w-4 h-4 text-success" />
          <span>TalentVerity AI 2.0 — Formerly HireSense-AI</span>
        </div>

        <h1 className="text-4xl md:text-5xl font-extrabold text-primary tracking-tight leading-tight">
          Intelligence grounded in evidence.
        </h1>

        <p className="text-base md:text-lg text-text-secondary max-w-2xl mx-auto leading-relaxed">
          Understand talent, discover verified opportunities, and make informed career and hiring decisions with
          agentic AI and verifiable document citations.
        </p>

        <div className="flex items-center justify-center gap-4 pt-2">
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

      {/* Differentiators Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-surface p-6 rounded-lg border border-border shadow-sm space-y-3">
          <div className="w-10 h-10 rounded-lg bg-selected text-secondary flex items-center justify-center font-bold">
            <FileCheck className="w-5 h-5 text-secondary" />
          </div>
          <h2 className="text-base font-bold text-text-primary">Verifiable Source Grounding</h2>
          <p className="text-xs text-text-secondary leading-relaxed">
            Every claim, matched skill, and interview question is cross-referenced with exact document offsets, page numbers, and SHA-256 content hashes. Zero hallucinated credentials.
          </p>
        </div>

        <div className="bg-surface p-6 rounded-lg border border-border shadow-sm space-y-3">
          <div className="w-10 h-10 rounded-lg bg-selected text-secondary flex items-center justify-center font-bold">
            <Layers className="w-5 h-5 text-secondary" />
          </div>
          <h2 className="text-base font-bold text-text-primary">Hybrid RAG & Domain Chunks</h2>
          <p className="text-xs text-text-secondary leading-relaxed">
            Combines BM25 lexical precision for technical tokens (C++, AWS, SQL) with dense semantic embeddings merged via Reciprocal Rank Fusion (RRF).
          </p>
        </div>

        <div className="bg-surface p-6 rounded-lg border border-border shadow-sm space-y-3">
          <div className="w-10 h-10 rounded-lg bg-selected text-secondary flex items-center justify-center font-bold">
            <ShieldCheck className="w-5 h-5 text-success" />
          </div>
          <h2 className="text-base font-bold text-text-primary">Human-in-the-Loop Ethics</h2>
          <p className="text-xs text-text-secondary leading-relaxed">
            Built strictly for human decision support. Never autonomously rejects applicants. Never infers protected personal attributes or fabricates resume achievements.
          </p>
        </div>
      </div>

      {/* Comparison: Generic Chatbots vs TalentVerity AI */}
      <div className="bg-surface p-8 rounded-lg border border-border shadow-sm space-y-6">
        <div>
          <h2 className="text-lg font-bold text-primary">Why TalentVerity AI Surpasses Generic Chatbots</h2>
          <p className="text-xs text-text-secondary">Measured architectural differences designed for enterprise verification.</p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-border text-text-muted font-semibold">
                <th className="py-2.5 px-3">Capability</th>
                <th className="py-2.5 px-3">Generic Resume Chatbots</th>
                <th className="py-2.5 px-3 bg-selected text-secondary font-bold">TalentVerity AI</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              <tr>
                <td className="py-3 px-3 font-medium text-text-primary">Factual Grounding</td>
                <td className="py-3 px-3 text-text-muted">High hallucination risk; creates unverified claims</td>
                <td className="py-3 px-3 bg-selected/50 font-semibold text-success">Strict deterministic citation validation</td>
              </tr>
              <tr>
                <td className="py-3 px-3 font-medium text-text-primary">Retrieval Strategy</td>
                <td className="py-3 px-3 text-text-muted">Simple fixed character chunking (truncates sentences)</td>
                <td className="py-3 px-3 bg-selected/50 font-semibold text-secondary">Domain-aware chunking preserving whole projects</td>
              </tr>
              <tr>
                <td className="py-3 px-3 font-medium text-text-primary">Technical Identifiers</td>
                <td className="py-3 px-3 text-text-muted">Drops symbols (e.g. C++, .NET, C# parsed as C)</td>
                <td className="py-3 px-3 bg-selected/50 font-semibold text-secondary">Custom boundary-safe lexical tokenizer</td>
              </tr>
              <tr>
                <td className="py-3 px-3 font-medium text-text-primary">Candidate Assessment</td>
                <td className="py-3 px-3 text-text-muted">Black-box percentage score presented as "hiring odds"</td>
                <td className="py-3 px-3 bg-selected/50 font-semibold text-secondary">Neutral requirement-to-evidence matrix</td>
              </tr>
              <tr>
                <td className="py-3 px-3 font-medium text-text-primary">Commercial Portability</td>
                <td className="py-3 px-3 text-text-muted">Locked to cloud servers and expensive API tokens</td>
                <td className="py-3 px-3 bg-selected/50 font-semibold text-secondary">TalentVerity Pro skill running 100% offline</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

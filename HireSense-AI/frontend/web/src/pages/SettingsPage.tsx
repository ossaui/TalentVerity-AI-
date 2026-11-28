import React, { useState } from "react";
import { Settings, ShieldCheck, Database, Cpu, CheckCircle2, User, LogOut, Lock } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export const SettingsPage: React.FC = () => {
  const { user, activeWorkspace, isAuthenticated, signout } = useAuth();
  const [retrievalModel, setRetrievalModel] = useState("hybrid_rrf");
  const [rrfK, setRrfK] = useState(60);
  const [dataRetentionDays, setDataRetentionDays] = useState(30);

  return (
    <div className="p-8 max-w-4xl mx-auto space-y-6">
      {/* Page Header */}
      <div className="bg-surface p-6 rounded-lg border border-border shadow-xs space-y-1">
        <h2 className="text-base font-bold text-text-primary">Platform Settings & Privacy Governance</h2>
        <p className="text-xs text-text-secondary">
          Configure multi-tenant workspace isolation, retrieval parameters, and privacy boundaries.
        </p>
      </div>

      {/* Account & Tenancy Card */}
      <div className="bg-surface p-6 rounded-lg border border-border shadow-xs space-y-4">
        <h3 className="text-sm font-bold text-text-primary flex items-center gap-2">
          <User className="w-4 h-4 text-secondary" />
          <span>User Account & Tenancy Isolation</span>
        </h3>

        {isAuthenticated && user ? (
          <div className="p-4 bg-surface-muted rounded-lg border border-border space-y-3 text-xs">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <span className="text-[10px] text-text-muted uppercase font-bold">Account Name</span>
                <p className="font-semibold text-text-primary mt-0.5">{user.full_name}</p>
              </div>
              <div>
                <span className="text-[10px] text-text-muted uppercase font-bold">Email Address</span>
                <p className="font-semibold text-text-primary mt-0.5">{user.email}</p>
              </div>
              <div>
                <span className="text-[10px] text-text-muted uppercase font-bold">Active Workspace</span>
                <p className="font-semibold text-text-primary mt-0.5">{activeWorkspace?.name || "Default Workspace"}</p>
              </div>
              <div>
                <span className="text-[10px] text-text-muted uppercase font-bold">Workspace ID</span>
                <p className="font-mono text-[11px] text-secondary mt-0.5">{activeWorkspace?.id || "default"}</p>
              </div>
            </div>

            <div className="pt-3 border-t border-border flex items-center justify-between">
              <span className="text-[11px] text-text-muted">Session active with verified JWT credentials.</span>
              <button
                onClick={signout}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-surface hover:bg-surface-muted text-error border border-border text-xs font-semibold transition-colors"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Sign Out</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="p-4 bg-surface-muted rounded-lg border border-border text-xs text-text-secondary">
            <span>You are currently in guest mode. </span>
            <strong className="text-text-primary">Sign in or create an account</strong> to persist documents across isolated private workspaces.
          </div>
        )}
      </div>

      {/* Retrieval Engine Configuration */}
      <div className="bg-surface p-6 rounded-lg border border-border shadow-xs space-y-4">
        <h3 className="text-sm font-bold text-text-primary flex items-center gap-2">
          <Cpu className="w-4 h-4 text-secondary" />
          <span>Agentic RAG Engine & Fusion Parameters</span>
        </h3>

        <div className="space-y-4 text-xs">
          <div>
            <label className="font-semibold text-text-primary block mb-1">Retrieval Fusion Architecture</label>
            <select
              value={retrievalModel}
              onChange={(e) => setRetrievalModel(e.target.value)}
              className="w-full p-2.5 bg-surface-muted border border-border rounded-lg text-text-primary focus:outline-hidden focus:border-secondary transition-colors"
            >
              <option value="hybrid_rrf">Hybrid RRF (BM25 Lexical + Dense Semantic) — Production Default</option>
              <option value="bm25_only">BM25 Sparse Only (Zero vector latency)</option>
              <option value="dense_only">Dense Semantic Vectors Only</option>
            </select>
            <span className="text-[11px] text-text-muted mt-1 block">
              Reciprocal Rank Fusion merges ranked document candidate lists without requiring score normalization across mismatched distributions.
            </span>
          </div>

          <div>
            <label className="font-semibold text-text-primary block mb-1">
              RRF Constant Parameter (<code className="font-mono">k = {rrfK}</code>)
            </label>
            <input
              type="range"
              min="20"
              max="100"
              value={rrfK}
              onChange={(e) => setRrfK(Number(e.target.value))}
              className="w-full accent-secondary"
            />
            <div className="flex justify-between text-[10px] text-text-muted">
              <span>k=20 (Favors top ranks)</span>
              <span>k=60 (Standard benchmark)</span>
              <span>k=100 (Smoothed ranks)</span>
            </div>
          </div>
        </div>
      </div>

      {/* Data Retention & Privacy Standard */}
      <div className="bg-surface p-6 rounded-lg border border-border shadow-xs space-y-4">
        <h3 className="text-sm font-bold text-text-primary flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-success" />
          <span>Privacy & Human-in-the-Loop Governance</span>
        </h3>

        <div className="p-4 bg-surface-muted rounded-lg text-xs space-y-2 border border-border text-text-secondary">
          <div className="font-semibold text-text-primary flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5 text-success" />
            <span>Zero Unverified Inferences Policy</span>
          </div>
          <p className="text-[11px] leading-relaxed">
            TalentVerity AI operates in human decision support mode. It never infers protected candidate characteristics, never autonomously disqualifies applicants, and requires direct substring document citations for all technical claims.
          </p>
        </div>
      </div>
    </div>
  );
};

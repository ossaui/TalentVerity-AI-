import React, { useState } from "react";
import { Settings, ShieldCheck, Database, Cpu, CheckCircle2 } from "lucide-react";

export const SettingsPage: React.FC = () => {
  const [retrievalModel, setRetrievalModel] = useState("hybrid_rrf");
  const [rrfK, setRrfK] = useState(60);
  const [dataRetentionDays, setDataRetentionDays] = useState(30);

  return (
    <div className="p-8 max-w-4xl mx-auto space-y-6">
      <div className="bg-surface p-6 rounded-lg border border-border shadow-sm space-y-1">
        <h2 className="text-base font-bold text-text-primary">Platform Settings & Privacy Governance</h2>
        <p className="text-xs text-text-secondary">
          Configure retrieval parameters, workspace isolation, and local privacy boundaries.
        </p>
      </div>

      {/* Retrieval Configuration */}
      <div className="bg-surface p-6 rounded-lg border border-border shadow-sm space-y-4">
        <h3 className="text-sm font-bold text-text-primary flex items-center gap-2">
          <Cpu className="w-4 h-4 text-secondary" />
          <span>Retrieval Engine Parameters</span>
        </h3>

        <div className="space-y-3 text-xs">
          <div>
            <label className="block font-semibold text-text-secondary mb-1">Active Retrieval Strategy</label>
            <select
              value={retrievalModel}
              onChange={(e) => setRetrievalModel(e.target.value)}
              className="w-full p-2 border border-border rounded bg-surface text-text-primary focus:outline-none focus:border-secondary"
            >
              <option value="hybrid_rrf">Hybrid RRF (BM25 + Dense Vectors) — Recommended</option>
              <option value="bm25_only">Sparse Lexical BM25 (Zero Memory Overhead)</option>
              <option value="tfidf">Legacy TF-IDF Cosine Similarity (Compatibility)</option>
            </select>
          </div>

          <div>
            <label className="block font-semibold text-text-secondary mb-1">Reciprocal Rank Fusion Constant (k)</label>
            <input
              type="number"
              value={rrfK}
              onChange={(e) => setRrfK(Number(e.target.value))}
              className="w-full p-2 border border-border rounded bg-surface text-text-primary focus:outline-none focus:border-secondary"
            />
            <p className="text-[10px] text-text-muted mt-0.5">Default k=60 balances high-ranking sparse and dense hits.</p>
          </div>
        </div>
      </div>

      {/* Data Governance */}
      <div className="bg-surface p-6 rounded-lg border border-border shadow-sm space-y-4">
        <h3 className="text-sm font-bold text-text-primary flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-success" />
          <span>Data Governance & Retention</span>
        </h3>

        <div className="space-y-3 text-xs">
          <div>
            <label className="block font-semibold text-text-secondary mb-1">Ephemeral Cache Retention (Days)</label>
            <input
              type="number"
              value={dataRetentionDays}
              onChange={(e) => setDataRetentionDays(Number(e.target.value))}
              className="w-full p-2 border border-border rounded bg-surface text-text-primary focus:outline-none focus:border-secondary"
            />
          </div>

          <div className="p-3 bg-surface-muted rounded border border-border text-[11px] text-text-secondary space-y-1">
            <div className="font-semibold text-text-primary">Local Storage Commitment:</div>
            <div>- Resumes and query logs remain stored strictly within the user's isolated workspace.</div>
            <div>- No customer resume data is ever shared with third-party foundation models for training.</div>
          </div>
        </div>
      </div>
    </div>
  );
};

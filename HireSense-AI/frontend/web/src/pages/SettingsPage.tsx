import React, { useEffect, useState } from "react";
import { Settings, ShieldCheck, Database, Cpu, CheckCircle2, Sun, Moon } from "lucide-react";

export const SettingsPage: React.FC = () => {
  const [retrievalModel, setRetrievalModel] = useState("hybrid_rrf");
  const [rrfK, setRrfK] = useState(60);
  const [dataRetentionDays, setDataRetentionDays] = useState(30);
  const [theme, setTheme] = useState<"light" | "dark">(() => {
    return (localStorage.getItem("talentverity_theme") as "light" | "dark") || "light";
  });

  const handleThemeChange = (newTheme: "light" | "dark") => {
    setTheme(newTheme);
    if (newTheme === "dark") {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
    localStorage.setItem("talentverity_theme", newTheme);
  };

  return (
    <div className="p-8 max-w-4xl mx-auto space-y-6">
      <div className="bg-surface p-6 rounded-lg border border-border shadow-sm space-y-1">
        <h2 className="text-base font-bold text-text-primary">Platform Settings & Privacy Governance</h2>
        <p className="text-xs text-text-secondary">
          Configure retrieval parameters, workspace isolation, and local privacy boundaries.
        </p>
      </div>

      {/* Appearance & Theme */}
      <div className="bg-surface p-6 rounded-lg border border-border shadow-sm space-y-4">
        <h3 className="text-sm font-bold text-text-primary flex items-center gap-2">
          <Sun className="w-4 h-4 text-warning" />
          <span>Interface Appearance & Theme</span>
        </h3>

        <div className="grid grid-cols-2 gap-4 text-xs">
          <button
            onClick={() => handleThemeChange("light")}
            className={`p-4 rounded-lg border text-left flex items-center justify-between transition-colors ${
              theme === "light"
                ? "border-secondary bg-selected font-semibold text-text-primary"
                : "border-border bg-surface-muted text-text-secondary hover:bg-surface"
            }`}
          >
            <div className="flex items-center gap-2.5">
              <Sun className="w-4 h-4 text-warning" />
              <div>
                <div className="font-semibold">Light Mode</div>
                <div className="text-[10px] text-text-muted">Warm off-white & crisp navy</div>
              </div>
            </div>
            {theme === "light" && <CheckCircle2 className="w-4 h-4 text-secondary" />}
          </button>

          <button
            onClick={() => handleThemeChange("dark")}
            className={`p-4 rounded-lg border text-left flex items-center justify-between transition-colors ${
              theme === "dark"
                ? "border-secondary bg-selected font-semibold text-text-primary"
                : "border-border bg-surface-muted text-text-secondary hover:bg-surface"
            }`}
          >
            <div className="flex items-center gap-2.5">
              <Moon className="w-4 h-4 text-secondary" />
              <div>
                <div className="font-semibold">Dark Mode</div>
                <div className="text-[10px] text-text-muted">Deep navy & high-contrast slate</div>
              </div>
            </div>
            {theme === "dark" && <CheckCircle2 className="w-4 h-4 text-secondary" />}
          </button>
        </div>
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

import React from "react";
import { FileDown, FileText, CheckCircle2, ShieldCheck, Download } from "lucide-react";

export const ReportsPage: React.FC = () => {
  const reports = [
    {
      title: "Candidate Resume Intelligence Report",
      description: "Full requirement verification matrix, documented skills, and evidence citations.",
      formats: ["Markdown", "JSON", "HTML"],
      date: "2026-11-28",
      type: "Candidate Audit",
    },
    {
      title: "Recruiter Evidence Guide",
      description: "Side-by-side qualification comparison and human evaluation interview guide.",
      formats: ["Markdown", "JSON"],
      date: "2026-11-28",
      type: "Hiring Evidence",
    },
    {
      title: "RAG Evaluation & Benchmark Report",
      description: "Precision, recall, NDCG, and latency measurements across 100 queries.",
      formats: ["Markdown", "CSV"],
      date: "2026-11-28",
      type: "Evaluation",
    },
  ];

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-6">
      <div className="bg-surface p-6 rounded-lg border border-border shadow-sm space-y-1">
        <h2 className="text-base font-bold text-text-primary">Reporting Engine & Permitted Exports</h2>
        <p className="text-xs text-text-secondary">
          Export verified analysis results in reproducible formats. All quantitative metrics are deterministically computed.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {reports.map((r, i) => (
          <div key={i} className="bg-surface p-6 rounded-lg border border-border shadow-sm flex flex-col justify-between space-y-4">
            <div className="space-y-2">
              <span className="text-[10px] font-bold uppercase tracking-wider text-secondary px-2 py-0.5 rounded bg-selected">
                {r.type}
              </span>
              <h3 className="text-sm font-bold text-text-primary">{r.title}</h3>
              <p className="text-xs text-text-secondary leading-relaxed">{r.description}</p>
            </div>

            <div className="pt-3 border-t border-border space-y-2">
              <div className="text-[11px] text-text-muted">Available Formats: {r.formats.join(", ")}</div>
              <button className="w-full py-2 bg-surface hover:bg-surface-muted text-text-primary text-xs font-semibold rounded border border-border flex items-center justify-center gap-1.5 transition-colors">
                <FileDown className="w-3.5 h-3.5 text-secondary" />
                <span>Export Report</span>
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

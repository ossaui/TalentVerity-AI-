import React, { useState } from "react";
import { Users, FileDown, ShieldCheck, CheckCircle2, AlertCircle, HelpCircle } from "lucide-react";

export const RecruitmentEvidencePage: React.FC = () => {
  const [humanNotes, setHumanNotes] = useState<Record<string, string>>({
    c1: "Strong production RAG evidence in Experience section. Schedule architecture deep dive.",
    c2: "Exceptional PyTorch and model training background. Clarify AWS deployment experience.",
  });

  const candidates = [
    {
      id: "c1",
      name: "Ambar Gurav",
      file: "sample_resume_ai_engineer.txt",
      reqStatus: {
        Python: "documented",
        FastAPI: "documented",
        AWS: "documented",
        RAG: "documented",
        Docker: "documented",
        Kubernetes: "documented",
        MLOps: "not_found",
      },
    },
    {
      id: "c2",
      name: "Jane Doe",
      file: "jane_doe_ml_engineer.pdf",
      reqStatus: {
        Python: "documented",
        FastAPI: "related",
        AWS: "not_found",
        RAG: "documented",
        Docker: "documented",
        Kubernetes: "not_found",
        MLOps: "documented",
      },
    },
  ];

  const requirements = ["Python", "FastAPI", "AWS", "RAG", "Docker", "Kubernetes", "MLOps"];

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-6">
      {/* Overview Banner */}
      <div className="bg-surface p-6 rounded-lg border border-border shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-bold text-text-primary">Recruitment Evidence Workspace</h2>
          <p className="text-xs text-text-secondary">
            Neutral candidate requirement matrix for authorized hiring teams. No automated rejections or gamified ranks.
          </p>
        </div>

        <button className="flex items-center gap-1.5 px-4 py-2 bg-primary hover:bg-primary-hover text-white text-xs font-semibold rounded-lg shadow-sm transition-colors">
          <FileDown className="w-3.5 h-3.5" />
          <span>Export Evidence Matrix</span>
        </button>
      </div>

      {/* Requirement Matrix Table */}
      <div className="bg-surface p-6 rounded-lg border border-border shadow-sm space-y-4">
        <h3 className="text-sm font-bold text-text-primary">Side-by-Side Requirement Evidence</h3>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-border text-text-muted font-semibold">
                <th className="py-2.5 px-3">Candidate</th>
                {requirements.map((req) => (
                  <th key={req} className="py-2.5 px-3 text-center">{req}</th>
                ))}
                <th className="py-2.5 px-3">Human Review Notes</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {candidates.map((cand) => (
                <tr key={cand.id} className="hover:bg-surface-muted/50 transition-colors">
                  <td className="py-3 px-3">
                    <div className="font-bold text-text-primary">{cand.name}</div>
                    <div className="text-[10px] text-text-muted font-mono">{cand.file}</div>
                  </td>

                  {requirements.map((req) => {
                    const st = cand.reqStatus[req as keyof typeof cand.reqStatus];
                    return (
                      <td key={req} className="py-3 px-3 text-center">
                        {st === "documented" && (
                          <span className="inline-block w-4 h-4 rounded-full bg-[#E7F3ED] text-success text-[10px] font-bold leading-4" title="Explicitly Documented">
                            ✓
                          </span>
                        )}
                        {st === "related" && (
                          <span className="inline-block w-4 h-4 rounded-full bg-selected text-secondary text-[10px] font-bold leading-4" title="Related Evidence">
                            ~
                          </span>
                        )}
                        {st === "not_found" && (
                          <span className="inline-block w-4 h-4 rounded-full bg-[#FDE8E8] text-error text-[10px] font-bold leading-4" title="Not Found">
                            -
                          </span>
                        )}
                      </td>
                    );
                  })}

                  <td className="py-3 px-3 max-w-xs">
                    <input
                      type="text"
                      value={humanNotes[cand.id] || ""}
                      onChange={(e) =>
                        setHumanNotes({ ...humanNotes, [cand.id]: e.target.value })
                      }
                      placeholder="Add recruiter notes..."
                      className="w-full px-2.5 py-1 text-xs border border-border rounded bg-surface-muted text-text-primary focus:outline-none focus:border-secondary"
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="p-3 bg-surface-muted rounded border border-border text-[11px] text-text-secondary flex items-start gap-2">
          <ShieldCheck className="w-4 h-4 text-success shrink-0 mt-0.5" />
          <div>
            <strong>Neutral Evaluation Standard</strong>: This workspace provides factual evidence mapping to support authorized recruiters.
            Decisions are kept under meaningful human control in compliance with ethical hiring principles.
          </div>
        </div>
      </div>
    </div>
  );
};

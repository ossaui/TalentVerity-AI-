import React, { useState, useEffect } from "react";
import { Users, FileDown, ShieldCheck, CheckCircle2, AlertCircle, HelpCircle, Loader2, RefreshCw } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useWorkspace } from "../context/WorkspaceContext";
import { listAnalysesAPI, getAnalysisAPI } from "../services/api";

interface EvidenceCandidate {
  id: string;
  name: string;
  file: string;
  reqStatus: Record<string, "documented" | "related" | "not_found">;
}

export const RecruitmentEvidencePage: React.FC = () => {
  const { activeWorkspace } = useAuth();
  const { activeAnalysis } = useWorkspace();
  const workspaceId = activeWorkspace?.id || "default";

  const [candidates, setCandidates] = useState<EvidenceCandidate[]>([]);
  const [requirements, setRequirements] = useState<string[]>([]);
  const [humanNotes, setHumanNotes] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState(true);
  const [analysisName, setAnalysisName] = useState("");

  const buildEvidenceFromAnalysis = (analysisResults: any[]) => {
    // Extract the union of all requirements from all candidates
    const allReqs = new Set<string>();
    for (const cand of analysisResults) {
      for (const ev of cand.requirementEvidence || []) {
        allReqs.add(ev.requirement);
      }
      // Fallback: also look at matchedSkills / missingSkills
      for (const s of cand.matchedSkills || []) allReqs.add(s);
      for (const s of cand.missingSkills || []) allReqs.add(s);
    }

    const reqList = Array.from(allReqs).sort();
    setRequirements(reqList);

    const evidenceCandidates: EvidenceCandidate[] = analysisResults.map((cand, idx) => {
      const reqStatus: Record<string, "documented" | "related" | "not_found"> = {};
      const matchedSet = new Set((cand.matchedSkills || []).map((s: string) => s.toLowerCase()));
      const missingSet = new Set((cand.missingSkills || []).map((s: string) => s.toLowerCase()));

      // Build status from requirementEvidence if available
      const evidenceMap = new Map<string, string>();
      for (const ev of cand.requirementEvidence || []) {
        evidenceMap.set(ev.requirement.toLowerCase(), ev.status);
      }

      for (const req of reqList) {
        const lowerReq = req.toLowerCase();
        if (evidenceMap.has(lowerReq)) {
          const st = evidenceMap.get(lowerReq)!;
          reqStatus[req] = st === "explicitly_documented" ? "documented" : st === "not_found" ? "not_found" : "related";
        } else if (matchedSet.has(lowerReq)) {
          reqStatus[req] = "documented";
        } else if (missingSet.has(lowerReq)) {
          reqStatus[req] = "not_found";
        } else {
          reqStatus[req] = "related";
        }
      }

      return {
        id: `c${idx}`,
        name: cand.candidateName || `Candidate ${idx + 1}`,
        file: cand.filename || "Unknown file",
        reqStatus,
      };
    });

    setCandidates(evidenceCandidates);
  };

  const loadEvidenceData = async () => {
    setIsLoading(true);

    // First try active analysis from workspace context
    if (activeAnalysis && activeAnalysis.results && activeAnalysis.results.length > 0) {
      setAnalysisName(activeAnalysis.name || activeAnalysis.jobTitle || "Active Analysis");
      buildEvidenceFromAnalysis(activeAnalysis.results);
      setIsLoading(false);
      return;
    }

    // Fallback: load the latest saved analysis from backend
    try {
      const analysesList = await listAnalysesAPI(workspaceId);
      if (analysesList.length > 0) {
        const full = await getAnalysisAPI(analysesList[0].id);
        if (full && full.results && full.results.length > 0) {
          setAnalysisName(full.name || full.job_title || "Saved Analysis");
          buildEvidenceFromAnalysis(full.results);
          setIsLoading(false);
          return;
        }
      }
    } catch (err) {
      console.warn("Could not load analyses for evidence:", err);
    }

    // No data available
    setCandidates([]);
    setRequirements([]);
    setIsLoading(false);
  };

  useEffect(() => {
    loadEvidenceData();
  }, [workspaceId, activeAnalysis]);

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-6">
      {/* Overview Banner */}
      <div className="bg-surface p-6 rounded-lg border border-border shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-bold text-text-primary">Recruitment Evidence Workspace</h2>
          <p className="text-xs text-text-secondary">
            Neutral candidate requirement matrix for authorized hiring teams. No automated rejections or gamified ranks.
          </p>
          {analysisName && (
            <p className="text-[11px] text-text-muted mt-1">
              Source: <strong className="text-text-primary">{analysisName}</strong> • Workspace: <strong>{activeWorkspace?.name || "Default"}</strong>
            </p>
          )}
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={loadEvidenceData}
            className="flex items-center gap-1.5 px-3 py-2 bg-surface hover:bg-surface-muted text-text-primary text-xs font-semibold rounded-lg border border-border transition-colors"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Refresh</span>
          </button>
          <button className="flex items-center gap-1.5 px-4 py-2 bg-primary hover:bg-primary-hover text-white text-xs font-semibold rounded-lg shadow-sm transition-colors">
            <FileDown className="w-3.5 h-3.5" />
            <span>Export Evidence Matrix</span>
          </button>
        </div>
      </div>

      {/* Loading State */}
      {isLoading ? (
        <div className="bg-surface p-12 rounded-lg border border-border text-center">
          <Loader2 className="w-6 h-6 text-secondary animate-spin mx-auto mb-2" />
          <span className="text-xs text-text-muted">Loading evidence from workspace analyses...</span>
        </div>
      ) : candidates.length === 0 ? (
        /* Empty State */
        <div className="bg-surface p-12 rounded-xl border border-dashed border-border text-center space-y-3">
          <Users className="w-8 h-8 text-text-muted mx-auto opacity-50" />
          <div className="text-sm font-semibold text-text-primary">No Candidate Evidence Available</div>
          <p className="text-xs text-text-secondary max-w-md mx-auto">
            Complete a resume analysis in <strong>Resume Intelligence</strong> to populate the evidence matrix.
            Upload candidate resumes and a job description, then run the analysis.
          </p>
        </div>
      ) : (
        /* Requirement Matrix Table */
        <div className="bg-surface p-6 rounded-lg border border-border shadow-sm space-y-4">
          <h3 className="text-sm font-bold text-text-primary">
            Side-by-Side Requirement Evidence ({candidates.length} candidates × {requirements.length} requirements)
          </h3>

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
                      const st = cand.reqStatus[req];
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
      )}
    </div>
  );
};

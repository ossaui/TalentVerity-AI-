import React, { useState } from "react";
import {
  Upload,
  FileText,
  ShieldCheck,
  AlertCircle,
  HelpCircle,
  CheckCircle2,
  Clock,
  Sparkles,
  ExternalLink,
  Info,
} from "lucide-react";
import { analyzeResumesAPI } from "../services/api";
import { CandidateAnalysisData } from "../types";

export const ResumeIntelligencePage: React.FC = () => {
  const [stage, setStage] = useState<1 | 2 | 3>(1);
  const [jobTitle, setJobTitle] = useState("Principal AI Architect");
  const [jobDescription, setJobDescription] = useState(
    "We are seeking an experienced Principal AI Architect to lead Agentic RAG development.\n" +
    "Required Qualifications: Python, FastAPI, AWS, Docker, Kubernetes, RAG, SQL, PostgreSQL.\n" +
    "Preferred Qualifications: C++, TypeScript, LangGraph.\n" +
    "Minimum 4+ years of hands-on production experience. Bachelor or Master degree in Computer Science."
  );
  const [files, setFiles] = useState<File[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [analysisResults, setAnalysisResults] = useState<CandidateAnalysisData[] | null>(null);
  const [selectedCandidateIndex, setSelectedCandidateIndex] = useState(0);
  const [activeEvidenceFilter, setActiveEvidenceFilter] = useState<string>("all");

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setFiles(Array.from(e.target.files));
    }
  };

  const handleStartAnalysis = async () => {
    setIsLoading(true);
    try {
      const results = await analyzeResumesAPI(jobDescription, jobTitle, files);
      setAnalysisResults(results);
      setStage(2);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const selectedCandidate = analysisResults ? analysisResults[selectedCandidateIndex] : null;

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-6">
      {/* 3-Stage Progress Bar */}
      <div className="bg-surface p-4 rounded-lg border border-border shadow-sm flex items-center justify-between text-xs">
        <div className="flex items-center gap-3">
          <div
            className={`w-7 h-7 rounded-full flex items-center justify-center font-bold ${
              stage >= 1 ? "bg-primary text-white" : "bg-surface-muted text-text-muted"
            }`}
          >
            1
          </div>
          <div>
            <div className="font-semibold text-text-primary">Stage 1: Documents & Role</div>
            <div className="text-[11px] text-text-muted">Upload resume and target requirements</div>
          </div>
        </div>

        <div className="w-12 h-0.5 bg-border hidden sm:block"></div>

        <div className="flex items-center gap-3">
          <div
            className={`w-7 h-7 rounded-full flex items-center justify-center font-bold ${
              stage >= 2 ? "bg-primary text-white" : "bg-surface-muted text-text-muted"
            }`}
          >
            2
          </div>
          <div>
            <div className="font-semibold text-text-primary">Stage 2: Requirement Evidence</div>
            <div className="text-[11px] text-text-muted">Grounded verification matrix</div>
          </div>
        </div>

        <div className="w-12 h-0.5 bg-border hidden sm:block"></div>

        <div className="flex items-center gap-3">
          <div
            className={`w-7 h-7 rounded-full flex items-center justify-center font-bold ${
              stage >= 3 ? "bg-primary text-white" : "bg-surface-muted text-text-muted"
            }`}
          >
            3
          </div>
          <div>
            <div className="font-semibold text-text-primary">Stage 3: Evidence & Actions</div>
            <div className="text-[11px] text-text-muted">Explore citations & recommendations</div>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      {stage === 1 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Left: Job Description Input */}
          <div className="bg-surface p-6 rounded-lg border border-border shadow-sm space-y-4">
            <h2 className="text-base font-bold text-text-primary">1. Target Job Description</h2>
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-text-secondary mb-1">Job Title</label>
                <input
                  type="text"
                  value={jobTitle}
                  onChange={(e) => setJobTitle(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-border rounded-lg bg-surface text-text-primary focus:outline-none focus:border-secondary"
                  placeholder="e.g. Principal AI Engineer"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-text-secondary mb-1">
                  Job Description & Qualifications
                </label>
                <textarea
                  rows={10}
                  value={jobDescription}
                  onChange={(e) => setJobDescription(e.target.value)}
                  className="w-full p-3 text-xs border border-border rounded-lg bg-surface text-text-primary focus:outline-none focus:border-secondary leading-relaxed font-mono"
                  placeholder="Paste job description text..."
                />
              </div>
            </div>
          </div>

          {/* Right: Resume Document Uploader */}
          <div className="bg-surface p-6 rounded-lg border border-border shadow-sm space-y-4 flex flex-col justify-between">
            <div className="space-y-4">
              <h2 className="text-base font-bold text-text-primary">2. Candidate Resumes</h2>
              <div className="border-2 border-dashed border-border rounded-lg p-8 text-center space-y-3 hover:border-secondary/60 transition-colors">
                <div className="w-12 h-12 rounded-full bg-selected text-secondary mx-auto flex items-center justify-center">
                  <Upload className="w-6 h-6" />
                </div>
                <div>
                  <label htmlFor="file-upload" className="text-xs font-semibold text-secondary hover:underline cursor-pointer">
                    Click to upload resumes
                  </label>
                  <p className="text-[11px] text-text-muted mt-1">Supported formats: PDF, DOCX, TXT (Max 15MB each)</p>
                </div>
                <input
                  id="file-upload"
                  type="file"
                  multiple
                  accept=".pdf,.docx,.txt"
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </div>

              {files.length > 0 && (
                <div className="space-y-1.5">
                  <div className="text-xs font-semibold text-text-secondary">Selected Files ({files.length}):</div>
                  {files.map((f, i) => (
                    <div key={i} className="flex items-center justify-between text-xs p-2 bg-surface-muted rounded border border-border">
                      <span className="font-medium text-text-primary truncate">{f.name}</span>
                      <span className="text-text-muted text-[11px]">{(f.size / 1024).toFixed(1)} KB</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="pt-4 border-t border-border">
              <button
                onClick={handleStartAnalysis}
                disabled={isLoading}
                className="w-full py-3 bg-primary hover:bg-primary-hover disabled:bg-primary/50 text-white text-xs font-semibold rounded-lg shadow-sm transition-all flex items-center justify-center gap-2"
              >
                {isLoading ? (
                  <>
                    <Clock className="w-4 h-4 animate-spin" />
                    <span>Executing Hybrid Evidence Analysis...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4 text-yellow-300" />
                    <span>Start Grounded Analysis</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      ) : selectedCandidate ? (
        <div className="space-y-6">
          {/* Results Header: Candidate Overview & Scores */}
          <div className="bg-surface p-6 rounded-lg border border-border shadow-sm grid grid-cols-1 md:grid-cols-4 gap-6 items-center">
            <div className="md:col-span-2 space-y-1">
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-bold text-text-primary">{selectedCandidate.candidateName}</h2>
                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-selected text-secondary">
                  Rank #{selectedCandidate.rank}
                </span>
              </div>
              <div className="text-xs text-text-secondary">
                {selectedCandidate.email || "No email listed"} | Source file: `{selectedCandidate.filename}`
              </div>
            </div>

            <div className="space-y-1">
              <div className="text-xs font-medium text-text-muted">Documented Skill Coverage</div>
              <div className="text-2xl font-bold text-secondary">{selectedCandidate.skillCoveragePct}%</div>
              <div className="w-full bg-border h-2 rounded-full overflow-hidden">
                <div
                  className="bg-secondary h-full rounded-full"
                  style={{ width: `${selectedCandidate.skillCoveragePct}%` }}
                ></div>
              </div>
            </div>

            <div className="space-y-1">
              <div className="text-xs font-medium text-text-muted flex items-center gap-1">
                <span>ATS Compatibility</span>
                <span title="Heuristic weighted signal, not hiring verdict.">
                  <Info className="w-3.5 h-3.5 text-text-muted" />
                </span>
              </div>
              <div className="text-2xl font-bold text-text-primary">{selectedCandidate.atsScore}/100</div>
              <div className="text-[10px] text-text-muted">Heuristic signal (40% skills, 20% exp)</div>
            </div>
          </div>

          {/* Requirement Verification Matrix */}
          <div className="bg-surface p-6 rounded-lg border border-border shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-text-primary">Requirement Verification Matrix</h3>
                <p className="text-xs text-text-secondary">Individual qualification evidence status with source excerpts</p>
              </div>

              {/* Status Filters */}
              <div className="flex items-center gap-2 text-xs">
                <button
                  onClick={() => setActiveEvidenceFilter("all")}
                  className={`px-2.5 py-1 rounded text-[11px] font-medium ${
                    activeEvidenceFilter === "all" ? "bg-primary text-white" : "bg-surface-muted text-text-secondary"
                  }`}
                >
                  All ({selectedCandidate.requirementEvidence.length})
                </button>
                <button
                  onClick={() => setActiveEvidenceFilter("explicitly_documented")}
                  className={`px-2.5 py-1 rounded text-[11px] font-medium ${
                    activeEvidenceFilter === "explicitly_documented" ? "bg-success text-white" : "bg-surface-muted text-text-secondary"
                  }`}
                >
                  Verified
                </button>
                <button
                  onClick={() => setActiveEvidenceFilter("not_found")}
                  className={`px-2.5 py-1 rounded text-[11px] font-medium ${
                    activeEvidenceFilter === "not_found" ? "bg-error text-white" : "bg-surface-muted text-text-secondary"
                  }`}
                >
                  Missing
                </button>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-border text-text-muted font-semibold">
                    <th className="py-2.5 px-3">Requirement</th>
                    <th className="py-2.5 px-3">Importance</th>
                    <th className="py-2.5 px-3">Evidence Status</th>
                    <th className="py-2.5 px-3">Source Excerpt</th>
                    <th className="py-2.5 px-3">Confidence</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {selectedCandidate.requirementEvidence
                    .filter((item) => activeEvidenceFilter === "all" || item.status === activeEvidenceFilter)
                    .map((item, idx) => (
                      <tr key={idx} className="hover:bg-surface-muted/50 transition-colors">
                        <td className="py-3 px-3 font-semibold text-text-primary">{item.requirement}</td>
                        <td className="py-3 px-3 uppercase text-[10px] font-bold text-text-muted">{item.importance}</td>
                        <td className="py-3 px-3">
                          {item.status === "explicitly_documented" && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-semibold bg-[#E7F3ED] text-success">
                              <CheckCircle2 className="w-3 h-3 text-success" />
                              Documented
                            </span>
                          )}
                          {item.status === "related_evidence" && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-semibold bg-selected text-secondary">
                              Related Evidence
                            </span>
                          )}
                          {item.status === "not_found" && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-semibold bg-[#FDE8E8] text-error">
                              <AlertCircle className="w-3 h-3 text-error" />
                              Not Found
                            </span>
                          )}
                        </td>
                        <td className="py-3 px-3 text-text-secondary max-w-md font-mono text-[11px]">
                          {item.excerpt ? `"${item.excerpt}"` : "No mention found in authorized document."}
                        </td>
                        <td className="py-3 px-3 font-semibold text-text-primary">{item.confidence.toFixed(0)}%</td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>

            <div className="p-3 bg-surface-muted rounded border border-border text-[11px] text-text-secondary flex items-start gap-2">
              <ShieldCheck className="w-4 h-4 text-success shrink-0 mt-0.5" />
              <div>
                <strong>Evidence Disclosure</strong>: Absence of resume documentation is not proof of missing capability.
                Candidate self-assessment guidelines recommend updating projects to explicitly demonstrate missing requirements.
              </div>
            </div>
          </div>

          {/* Reset / New Analysis */}
          <div className="flex justify-end">
            <button
              onClick={() => {
                setStage(1);
                setAnalysisResults(null);
              }}
              className="px-4 py-2 bg-surface hover:bg-surface-muted text-text-primary text-xs font-semibold rounded-lg border border-border transition-colors"
            >
              Analyze Another Document
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
};

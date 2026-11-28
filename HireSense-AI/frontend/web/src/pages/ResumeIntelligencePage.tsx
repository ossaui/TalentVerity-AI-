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
  ChevronRight,
  Award,
  Users,
  BarChart2,
  ListFilter,
  FileSearch,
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
      setSelectedCandidateIndex(0);
      setStage(2);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const selectedCandidate = analysisResults ? analysisResults[selectedCandidateIndex] : null;

  // Batch analytics calculations
  const totalCandidates = analysisResults ? analysisResults.length : 0;
  const averageScore = analysisResults && totalCandidates > 0
    ? (analysisResults.reduce((acc, c) => acc + c.atsScore, 0) / totalCandidates).toFixed(1)
    : "0.0";
  const topCandidate = analysisResults && analysisResults.length > 0 ? analysisResults[0] : null;

  // Aggregate pool missing skills
  const poolMissingSkills = analysisResults
    ? Array.from(new Set(analysisResults.flatMap((c) => c.missingSkills))).slice(0, 8)
    : [];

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
            <div className="font-semibold text-text-primary">Stage 2: Candidate Comparison & Rankings</div>
            <div className="text-[11px] text-text-muted">Comparative ATS & semantic evidence table</div>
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
            <div className="font-semibold text-text-primary">Stage 3: Evidence Matrix & Guide</div>
            <div className="text-[11px] text-text-muted">Explore citations & interview questions</div>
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
              <h2 className="text-base font-bold text-text-primary">2. Candidate Resumes (Batch Upload)</h2>
              <div className="border-2 border-dashed border-border rounded-lg p-8 text-center space-y-3 hover:border-secondary/60 transition-colors">
                <div className="w-12 h-12 rounded-full bg-selected text-secondary mx-auto flex items-center justify-center">
                  <Upload className="w-6 h-6" />
                </div>
                <div>
                  <label htmlFor="file-upload" className="text-xs font-semibold text-secondary hover:underline cursor-pointer">
                    Click to select multiple resumes
                  </label>
                  <p className="text-[11px] text-text-muted mt-1">Supported formats: PDF, DOCX, TXT (Upload 1 or more to compare)</p>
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
                <div className="space-y-1.5 max-h-48 overflow-y-auto">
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
                    <span>Executing Multi-Candidate Hybrid Analysis...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4 text-yellow-300" />
                    <span>Compare All Candidates ({files.length > 0 ? files.length : 3})</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      ) : analysisResults && selectedCandidate ? (
        <div className="space-y-6">
          {/* Top KPI Metrics Banner */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-surface p-4 rounded-lg border border-border shadow-xs flex items-center gap-3">
              <div className="p-2.5 rounded-lg bg-selected text-secondary">
                <Users className="w-5 h-5" />
              </div>
              <div>
                <div className="text-xs text-text-secondary font-medium">Candidates Analyzed</div>
                <div className="text-xl font-bold text-text-primary">{totalCandidates}</div>
              </div>
            </div>

            <div className="bg-surface p-4 rounded-lg border border-border shadow-xs flex items-center gap-3">
              <div className="p-2.5 rounded-lg bg-[#E7F3ED] text-success">
                <BarChart2 className="w-5 h-5" />
              </div>
              <div>
                <div className="text-xs text-text-secondary font-medium">Average Match Score</div>
                <div className="text-xl font-bold text-text-primary">{averageScore}/100</div>
              </div>
            </div>

            <div className="bg-surface p-4 rounded-lg border border-border shadow-xs flex items-center gap-3">
              <div className="p-2.5 rounded-lg bg-[#FEF3C7] text-warning">
                <Award className="w-5 h-5" />
              </div>
              <div className="truncate">
                <div className="text-xs text-text-secondary font-medium">Top Candidate</div>
                <div className="text-sm font-bold text-text-primary truncate">
                  {topCandidate ? topCandidate.candidateName : "None"}
                </div>
                <div className="text-[10px] text-text-muted">{topCandidate ? `${topCandidate.atsScore}/100 score` : ""}</div>
              </div>
            </div>

            <div className="bg-surface p-4 rounded-lg border border-border shadow-xs flex items-center gap-3">
              <div className="p-2.5 rounded-lg bg-[#FDE8E8] text-error">
                <AlertCircle className="w-5 h-5" />
              </div>
              <div className="truncate">
                <div className="text-xs text-text-secondary font-medium">Pool Skill Gaps</div>
                <div className="text-xs font-semibold text-text-primary truncate">
                  {poolMissingSkills.length > 0 ? poolMissingSkills.slice(0, 3).join(", ") : "None detected"}
                </div>
                <div className="text-[10px] text-text-muted">{poolMissingSkills.length} unverified requirements</div>
              </div>
            </div>
          </div>

          {/* ALL CANDIDATES RANKING & COMPARISON TABLE (Like earlier dashboard) */}
          <div className="bg-surface p-6 rounded-lg border border-border shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold text-text-primary flex items-center gap-2">
                  <ListFilter className="w-4 h-4 text-secondary" />
                  <span>Candidate Rankings & Comparative Matrix ({totalCandidates})</span>
                </h2>
                <p className="text-xs text-text-secondary">
                  Compare all candidates side-by-side. Click any row or "Inspect Evidence" to view individual verification matrix.
                </p>
              </div>

              <button
                onClick={() => {
                  setStage(1);
                  setAnalysisResults(null);
                }}
                className="px-3 py-1.5 bg-surface hover:bg-surface-muted text-text-primary text-xs font-semibold rounded-lg border border-border transition-colors"
              >
                + Analyze New Batch
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-border text-text-muted font-semibold bg-surface-muted/40">
                    <th className="py-3 px-3 w-16">Rank</th>
                    <th className="py-3 px-3">Candidate</th>
                    <th className="py-3 px-3 w-40">ATS Score</th>
                    <th className="py-3 px-3">Semantic</th>
                    <th className="py-3 px-3">Skill Coverage</th>
                    <th className="py-3 px-3">Matched Skills</th>
                    <th className="py-3 px-3">Missing Gaps</th>
                    <th className="py-3 px-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {analysisResults.map((cand, idx) => {
                    const isSelected = selectedCandidateIndex === idx;
                    return (
                      <tr
                        key={idx}
                        onClick={() => setSelectedCandidateIndex(idx)}
                        className={`cursor-pointer transition-colors ${
                          isSelected
                            ? "bg-selected border-l-4 border-secondary font-medium"
                            : "hover:bg-surface-muted/50"
                        }`}
                      >
                        <td className="py-3.5 px-3">
                          <span
                            className={`inline-flex items-center justify-center w-6 h-6 rounded-full text-xs font-bold ${
                              cand.rank === 1
                                ? "bg-amber-100 text-amber-800 border border-amber-300"
                                : cand.rank === 2
                                ? "bg-slate-200 text-slate-700"
                                : cand.rank === 3
                                ? "bg-orange-100 text-orange-800"
                                : "bg-surface-muted text-text-muted"
                            }`}
                          >
                            #{cand.rank}
                          </span>
                        </td>
                        <td className="py-3.5 px-3">
                          <div className="font-bold text-text-primary">{cand.candidateName}</div>
                          <div className="text-[11px] text-text-secondary truncate max-w-xs">{cand.filename}</div>
                        </td>
                        <td className="py-3.5 px-3">
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-text-primary">{cand.atsScore}</span>
                            <div className="flex-1 bg-border h-2 rounded-full overflow-hidden">
                              <div
                                className={`h-full rounded-full ${
                                  cand.atsScore >= 80 ? "bg-success" : cand.atsScore >= 65 ? "bg-secondary" : "bg-warning"
                                }`}
                                style={{ width: `${Math.min(cand.atsScore, 100)}%` }}
                              ></div>
                            </div>
                          </div>
                        </td>
                        <td className="py-3.5 px-3 text-text-secondary font-semibold">{cand.semanticScore}%</td>
                        <td className="py-3.5 px-3">
                          <span className="font-semibold text-secondary">{cand.skillCoveragePct}%</span>
                        </td>
                        <td className="py-3.5 px-3">
                          <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-semibold bg-[#E7F3ED] text-success">
                            {cand.matchedSkills.length} matched
                          </span>
                        </td>
                        <td className="py-3.5 px-3">
                          <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-semibold bg-[#FDE8E8] text-error">
                            {cand.missingSkills.length} missing
                          </span>
                        </td>
                        <td className="py-3.5 px-3 text-right">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedCandidateIndex(idx);
                            }}
                            className={`px-3 py-1 rounded text-xs font-semibold transition-colors ${
                              isSelected
                                ? "bg-primary text-white"
                                : "bg-surface-muted hover:bg-surface border border-border text-text-primary"
                            }`}
                          >
                            {isSelected ? "Inspecting" : "Inspect"}
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Quick Candidate Switcher Pills */}
          <div className="bg-surface p-4 rounded-lg border border-border shadow-xs space-y-2">
            <div className="text-xs font-semibold text-text-secondary">Inspect Candidate Evidence:</div>
            <div className="flex flex-wrap gap-2">
              {analysisResults.map((cand, idx) => (
                <button
                  key={idx}
                  onClick={() => setSelectedCandidateIndex(idx)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-all flex items-center gap-2 ${
                    selectedCandidateIndex === idx
                      ? "bg-primary text-white border-primary shadow-xs"
                      : "bg-surface-muted hover:bg-surface border-border text-text-secondary"
                  }`}
                >
                  <span className="font-bold">#{cand.rank}</span>
                  <span>{cand.candidateName}</span>
                  <span className={`text-[10px] px-1.5 py-0.2 rounded font-semibold ${
                    selectedCandidateIndex === idx ? "bg-white/20 text-white" : "bg-selected text-secondary"
                  }`}>
                    {cand.atsScore}/100
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* SELECTED CANDIDATE DETAIL PANEL */}
          <div className="space-y-6 border-t-2 border-border/60 pt-4">
            {/* Candidate Header & Scores */}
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
                  <span title="Heuristic weighted signal, not autonomous hiring verdict.">
                    <Info className="w-3.5 h-3.5 text-text-muted" />
                  </span>
                </div>
                <div className="text-2xl font-bold text-text-primary">{selectedCandidate.atsScore}/100</div>
                <div className="text-[10px] text-text-muted">Heuristic signal (40% skills, 20% exp)</div>
              </div>
            </div>

            {/* Matched vs Missing Skills Badges */}
            <div className="bg-surface p-6 rounded-lg border border-border shadow-sm grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <div className="text-xs font-bold text-success flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Documented Skills ({selectedCandidate.matchedSkills.length})</span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {selectedCandidate.matchedSkills.length > 0 ? (
                    selectedCandidate.matchedSkills.map((s, i) => (
                      <span key={i} className="px-2 py-1 rounded text-xs bg-[#E7F3ED] text-success font-semibold border border-success/20">
                        {s}
                      </span>
                    ))
                  ) : (
                    <span className="text-xs text-text-muted">No direct catalog matches detected.</span>
                  )}
                </div>
              </div>

              <div className="space-y-2">
                <div className="text-xs font-bold text-error flex items-center gap-1.5">
                  <AlertCircle className="w-4 h-4" />
                  <span>Missing Requirements ({selectedCandidate.missingSkills.length})</span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {selectedCandidate.missingSkills.length > 0 ? (
                    selectedCandidate.missingSkills.map((s, i) => (
                      <span key={i} className="px-2 py-1 rounded text-xs bg-[#FDE8E8] text-error font-semibold border border-error/20">
                        {s}
                      </span>
                    ))
                  ) : (
                    <span className="text-xs text-text-muted">Zero missing requirements! All criteria documented.</span>
                  )}
                </div>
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
                    className={`px-2.5 py-1 rounded text-[11px] font-medium transition-colors ${
                      activeEvidenceFilter === "all" ? "bg-primary text-white" : "bg-surface-muted text-text-secondary hover:bg-surface"
                    }`}
                  >
                    All ({selectedCandidate.requirementEvidence.length})
                  </button>
                  <button
                    onClick={() => setActiveEvidenceFilter("explicitly_documented")}
                    className={`px-2.5 py-1 rounded text-[11px] font-medium transition-colors ${
                      activeEvidenceFilter === "explicitly_documented" ? "bg-success text-white" : "bg-surface-muted text-text-secondary hover:bg-surface"
                    }`}
                  >
                    Documented
                  </button>
                  <button
                    onClick={() => setActiveEvidenceFilter("not_found")}
                    className={`px-2.5 py-1 rounded text-[11px] font-medium transition-colors ${
                      activeEvidenceFilter === "not_found" ? "bg-error text-white" : "bg-surface-muted text-text-secondary hover:bg-surface"
                    }`}
                  >
                    Missing
                  </button>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-border text-text-muted font-semibold bg-surface-muted/40">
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

            {/* Why This Score & Interview Guide */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Why This Score */}
              <div className="bg-surface p-6 rounded-lg border border-border shadow-sm space-y-3">
                <h3 className="text-sm font-bold text-text-primary flex items-center gap-2">
                  <Info className="w-4 h-4 text-secondary" />
                  <span>Transparent Scoring Rationale</span>
                </h3>
                <div className="space-y-2">
                  {selectedCandidate.explanation && selectedCandidate.explanation.length > 0 ? (
                    selectedCandidate.explanation.map((exp, i) => (
                      <div key={i} className="text-xs text-text-secondary flex items-start gap-2 p-2 bg-surface-muted rounded">
                        <span className="w-1.5 h-1.5 rounded-full bg-secondary shrink-0 mt-1.5"></span>
                        <span>{exp}</span>
                      </div>
                    ))
                  ) : (
                    <div className="text-xs text-text-muted">Standard ATS heuristic scoring applied.</div>
                  )}
                </div>
              </div>

              {/* Targeted Interview Questions */}
              <div className="bg-surface p-6 rounded-lg border border-border shadow-sm space-y-3">
                <h3 className="text-sm font-bold text-text-primary flex items-center gap-2">
                  <HelpCircle className="w-4 h-4 text-secondary" />
                  <span>Targeted Technical Interview Questions</span>
                </h3>
                <div className="space-y-2">
                  {selectedCandidate.interviewQuestions && selectedCandidate.interviewQuestions.length > 0 ? (
                    selectedCandidate.interviewQuestions.slice(0, 3).map((q, i) => (
                      <div key={i} className="p-3 bg-surface-muted rounded border border-border text-xs space-y-1">
                        <div className="font-semibold text-text-primary">{q.question}</div>
                        <div className="text-[11px] text-text-muted">Expected Concepts: {q.expectedConcepts}</div>
                      </div>
                    ))
                  ) : (
                    <div className="text-xs text-text-muted">No custom interview questions generated.</div>
                  )}
                </div>
              </div>
            </div>

            {/* Recruiter Report Card */}
            {selectedCandidate.recruiterReport && (
              <div className="bg-surface p-6 rounded-lg border border-border shadow-sm space-y-2">
                <h3 className="text-sm font-bold text-text-primary flex items-center gap-2">
                  <FileText className="w-4 h-4 text-secondary" />
                  <span>Executive Recruiter Summary</span>
                </h3>
                <p className="text-xs text-text-secondary leading-relaxed bg-surface-muted p-4 rounded border border-border font-sans">
                  {selectedCandidate.recruiterReport}
                </p>
              </div>
            )}
          </div>
        </div>
      ) : null}
    </div>
  );
};

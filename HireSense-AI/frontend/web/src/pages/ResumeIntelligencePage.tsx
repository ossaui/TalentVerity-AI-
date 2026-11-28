import React, { useState, useEffect } from "react";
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
  History,
  Plus,
  Trash2,
  GitCompare,
  ArrowRight,
  Download,
  Copy,
  Check,
  RefreshCw,
} from "lucide-react";
import { analyzeResumesAPI, listResumesAPI, uploadResumeVersionAPI, compareResumesAPI, improveResumeAPI, generateImprovedResumeAPI } from "../services/api";
import { CandidateAnalysisData, NavigationTab } from "../types";
import { useWorkspace } from "../context/WorkspaceContext";
import { useAuth } from "../context/AuthContext";

interface ResumeIntelligencePageProps {
  onNavigate?: (tab: NavigationTab) => void;
}

export const ResumeIntelligencePage: React.FC<ResumeIntelligencePageProps> = ({ onNavigate }) => {
  const { activeWorkspace } = useAuth();
  const {
    activeAnalysis,
    setActiveAnalysis,
    saveStatus,
    savedAnalyses,
    saveCurrentAnalysis,
    loadAnalysis,
    deleteAnalysis,
    startNewAnalysis,
    setSelectedJobDescription,
  } = useWorkspace();

  const [stage, setStage] = useState<1 | 2 | 3>(activeAnalysis ? 2 : 1);
  const [jobTitle, setJobTitle] = useState(activeAnalysis?.jobTitle || "Principal AI Architect");
  const [jobDescription, setJobDescription] = useState(
    activeAnalysis?.jobDescription ||
      "We are seeking an experienced Principal AI Architect to lead Agentic RAG development.\n" +
      "Required Qualifications: Python, FastAPI, AWS, Docker, Kubernetes, RAG, SQL, PostgreSQL.\n" +
      "Preferred Qualifications: C++, TypeScript, LangGraph.\n" +
      "Minimum 4+ years of hands-on production experience. Bachelor or Master degree in Computer Science."
  );
  const [files, setFiles] = useState<File[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedCandidateIndex, setSelectedCandidateIndex] = useState(0);
  const [activeEvidenceFilter, setActiveEvidenceFilter] = useState<string>("all");
  const [showHistoryDropdown, setShowHistoryDropdown] = useState(false);
  const [analysisError, setAnalysisError] = useState<string | null>(null);

  // Resume Version Manager Modal State
  const [showResumeManager, setShowResumeManager] = useState(false);
  const [managerTab, setManagerTab] = useState<"list" | "upload" | "compare" | "improve">("list");
  const [workspaceResumes, setWorkspaceResumes] = useState<any[]>([]);
  const [loadingResumes, setLoadingResumes] = useState(false);

  // Version Upload State
  const [versionParentId, setVersionParentId] = useState<string>("");
  const [versionFile, setVersionFile] = useState<File | null>(null);
  const [changeNotes, setChangeNotes] = useState<string>("");
  const [uploadVersionSuccess, setUploadVersionSuccess] = useState<any | null>(null);

  // Version Comparison State
  const [compareDocId1, setCompareDocId1] = useState<string>("");
  const [compareDocId2, setCompareDocId2] = useState<string>("");
  const [comparisonResult, setComparisonResult] = useState<any | null>(null);
  const [comparing, setComparing] = useState(false);

  // Resume Improvement State
  const [improveDocId, setImproveDocId] = useState<string>("");
  const [improveResult, setImproveResult] = useState<any | null>(null);
  const [improving, setImproving] = useState(false);
  const [generatedDraft, setGeneratedDraft] = useState<string | null>(null);
  const [copiedDraft, setCopiedDraft] = useState(false);

  const workspaceId = activeWorkspace?.id || "default";

  // Sync state if activeAnalysis changes from context
  useEffect(() => {
    if (activeAnalysis && activeAnalysis.results) {
      setJobTitle(activeAnalysis.jobTitle);
      setJobDescription(activeAnalysis.jobDescription);
      setStage(2);
    }
  }, [activeAnalysis]);

  const loadWorkspaceResumes = async () => {
    setLoadingResumes(true);
    try {
      const res = await listResumesAPI(workspaceId);
      setWorkspaceResumes(res);
      if (res.length > 0 && !versionParentId) {
        setVersionParentId(res[0].id);
      }
      if (res.length >= 2) {
        setCompareDocId1(res[0].id);
        setCompareDocId2(res[1].id);
      } else if (res.length === 1) {
        setCompareDocId1(res[0].id);
        setCompareDocId2(res[0].id);
      }
      if (res.length > 0 && !improveDocId) {
        setImproveDocId(res[0].id);
      }
    } catch (err) {
      console.warn("Could not load workspace resumes:", err);
    } finally {
      setLoadingResumes(false);
    }
  };

  useEffect(() => {
    if (showResumeManager) {
      loadWorkspaceResumes();
    }
  }, [showResumeManager, workspaceId]);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setFiles(Array.from(e.target.files));
      setAnalysisError(null);
    }
  };

  const handleStartAnalysis = async () => {
    setIsLoading(true);
    setAnalysisError(null);
    try {
      const results = await analyzeResumesAPI(jobDescription, jobTitle, files, workspaceId);
      const newAnalysis = {
        name: `Analysis: ${jobTitle}`,
        jobTitle,
        jobDescription,
        results,
        status: "completed" as const,
      };
      setActiveAnalysis(newAnalysis);
      setSelectedJobDescription(jobDescription);
      setSelectedCandidateIndex(0);
      setStage(2);

      // Persist to backend database immediately
      await saveCurrentAnalysis(newAnalysis.name);
    } catch (err: any) {
      console.error("Analysis execution error:", err);
      setAnalysisError(err.message || "Could not complete analysis. Ensure server is running and file formats are valid.");
    } finally {
      setIsLoading(false);
    }
  };

  const analysisResults = activeAnalysis?.results || null;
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

  const handleAskAIAboutAnalysis = () => {
    setSelectedJobDescription(jobDescription);
    if (onNavigate) {
      onNavigate("agent");
    }
  };

  const handleRunComparison = async () => {
    if (!compareDocId1 || !compareDocId2) return;
    setComparing(true);
    try {
      const res = await compareResumesAPI(compareDocId1, compareDocId2, jobDescription);
      setComparisonResult(res);
    } catch (err) {
      console.error("Comparison error:", err);
    } finally {
      setComparing(false);
    }
  };

  const handleRunImprovement = async () => {
    const targetDoc = workspaceResumes.find((d) => d.id === improveDocId);
    if (!targetDoc) return;
    setImproving(true);
    try {
      const res = await improveResumeAPI(targetDoc.filename || "Resume", jobDescription);
      setImproveResult(res);
      setGeneratedDraft(null);
    } catch (err) {
      console.error("Improvement error:", err);
    } finally {
      setImproving(false);
    }
  };

  const handleGenerateDraft = async () => {
    if (!improveResult) return;
    const targetDoc = workspaceResumes.find((d) => d.id === improveDocId);
    const addedStr = (improveResult.missing_skills || []).slice(0, 5).join(", ");
    try {
      const draftRes = await generateImprovedResumeAPI(
        `Original candidate experience from ${targetDoc?.filename || "Resume"}.\n\n### Documented Competencies\n- Architected production microservices.\n- Configured CI/CD automation pipelines.`,
        jobTitle,
        addedStr
      );
      setGeneratedDraft(draftRes.content);
    } catch (err) {
      console.error("Draft generation error:", err);
    }
  };

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-6">
      {/* PERSISTENT ANALYSIS TOOLBAR */}
      <div className="bg-surface p-4 rounded-lg border border-border shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-selected flex items-center justify-center text-primary font-bold">
            <FileSearch className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-sm font-bold text-text-primary">
                {activeAnalysis?.name || `Screening Session: ${jobTitle}`}
              </span>
              {/* Save Status Badge */}
              {saveStatus === "saving" && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-semibold bg-amber-50 text-amber-700 border border-amber-200">
                  <Clock className="w-3 h-3 animate-spin" /> Saving...
                </span>
              )}
              {saveStatus === "saved" && activeAnalysis && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                  <CheckCircle2 className="w-3 h-3" /> Saved to Workspace
                </span>
              )}
              {saveStatus === "error" && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-semibold bg-rose-50 text-rose-700 border border-rose-200">
                  <AlertCircle className="w-3 h-3" /> Save failed
                </span>
              )}
            </div>
            <div className="text-[11px] text-text-secondary flex items-center gap-2">
              <span>Workspace: <strong>{activeWorkspace?.name || "Default"}</strong></span>
              {activeAnalysis?.updatedAt && (
                <>
                  <span>•</span>
                  <span>Updated: {new Date(activeAnalysis.updatedAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</span>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Toolbar Actions */}
        <div className="flex items-center gap-2 flex-wrap">
          {/* Saved History Dropdown */}
          <div className="relative">
            <button
              onClick={() => setShowHistoryDropdown(!showHistoryDropdown)}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-surface-muted hover:bg-surface text-text-primary border border-border rounded-lg text-xs font-semibold transition-colors"
            >
              <History className="w-3.5 h-3.5 text-secondary" />
              <span>History ({savedAnalyses.length})</span>
            </button>

            {showHistoryDropdown && (
              <div className="absolute right-0 mt-1 w-72 bg-surface rounded-lg border border-border shadow-lg py-2 z-50 divide-y divide-border">
                <div className="px-3 py-1 text-[11px] font-bold text-text-muted uppercase tracking-wider">
                  Saved Screening Sessions
                </div>
                {savedAnalyses.length === 0 ? (
                  <div className="p-3 text-xs text-text-secondary text-center">No saved analyses yet.</div>
                ) : (
                  <div className="max-h-60 overflow-y-auto divide-y divide-border">
                    {savedAnalyses.map((sa) => (
                      <div
                        key={sa.id}
                        className={`p-2.5 hover:bg-surface-muted transition-colors flex items-center justify-between gap-2 ${
                          activeAnalysis?.id === sa.id ? "bg-selected" : ""
                        }`}
                      >
                        <div
                          className="flex-1 cursor-pointer truncate"
                          onClick={() => {
                            loadAnalysis(sa.id);
                            setShowHistoryDropdown(false);
                          }}
                        >
                          <div className="text-xs font-bold text-text-primary truncate">{sa.name}</div>
                          <div className="text-[10px] text-text-secondary">
                            {sa.candidate_count} candidates • Top: {sa.top_candidate_name || "N/A"} ({sa.top_score || 0} pts)
                          </div>
                        </div>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            deleteAnalysis(sa.id);
                          }}
                          className="p-1 text-text-muted hover:text-error transition-colors"
                          title="Delete Analysis"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Resume Version Management Button */}
          <button
            onClick={() => setShowResumeManager(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-surface hover:bg-surface-muted text-text-primary border border-border rounded-lg text-xs font-semibold transition-colors"
          >
            <GitCompare className="w-3.5 h-3.5 text-primary" />
            <span>My Resumes & Versions</span>
          </button>

          {/* Ask AI Action */}
          {activeAnalysis && (
            <button
              onClick={handleAskAIAboutAnalysis}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-primary hover:bg-primary-hover text-white rounded-lg text-xs font-semibold shadow-xs transition-colors"
            >
              <Sparkles className="w-3.5 h-3.5 text-yellow-300" />
              <span>Ask AI About Analysis</span>
            </button>
          )}

          {/* New Analysis Action */}
          <button
            onClick={() => {
              startNewAnalysis();
              setStage(1);
              setFiles([]);
            }}
            className="flex items-center gap-1 px-3 py-1.5 bg-surface-muted hover:bg-surface text-text-primary border border-border rounded-lg text-xs font-semibold transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>New Batch</span>
          </button>
        </div>
      </div>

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
            <div className="font-semibold text-text-primary">Stage 2: Candidate Rankings & Comparison</div>
            <div className="text-[11px] text-text-muted">Multi-candidate evaluation matrix</div>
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
            <div className="font-semibold text-text-primary">Stage 3: Evidence & Verification</div>
            <div className="text-[11px] text-text-muted">Explore citations and interview rubrics</div>
          </div>
        </div>
      </div>

      {analysisError && (
        <div className="p-4 bg-rose-50 border border-rose-200 text-rose-800 rounded-lg text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
          <span>{analysisError}</span>
        </div>
      )}

      {/* STAGE 1: Upload and Configuration */}
      {stage === 1 && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Left Column: Target Role & Requirements */}
          <div className="bg-surface p-6 rounded-lg border border-border shadow-sm space-y-4">
            <h2 className="text-base font-bold text-text-primary">1. Target Position & Requirements</h2>
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-text-secondary mb-1">Target Job Title</label>
                <input
                  type="text"
                  value={jobTitle}
                  onChange={(e) => setJobTitle(e.target.value)}
                  className="w-full text-xs p-2.5 bg-surface border border-border rounded-lg text-text-primary focus:ring-1 focus:ring-primary focus:border-primary outline-none"
                  placeholder="e.g. Principal AI Architect"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-text-secondary mb-1">Job Description & Competencies</label>
                <textarea
                  rows={8}
                  value={jobDescription}
                  onChange={(e) => setJobDescription(e.target.value)}
                  className="w-full text-xs p-2.5 bg-surface border border-border rounded-lg text-text-primary focus:ring-1 focus:ring-primary focus:border-primary outline-none font-mono"
                  placeholder="Paste job description with required skills, experience level, and certifications..."
                />
              </div>
            </div>
          </div>

          {/* Right Column: Multi-Candidate Batch Upload */}
          <div className="bg-surface p-6 rounded-lg border border-border shadow-sm space-y-4 flex flex-col justify-between">
            <div>
              <h2 className="text-base font-bold text-text-primary">2. Candidate Resumes (Batch Upload)</h2>
              <p className="text-xs text-text-secondary mb-4">
                Upload multiple PDF, DOCX, or TXT candidate resumes for comparative screening.
              </p>

              <div className="border-2 border-dashed border-border hover:border-secondary p-6 rounded-lg text-center bg-surface-muted/30 transition-colors cursor-pointer relative">
                <input
                  type="file"
                  multiple
                  onChange={handleFileUpload}
                  className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                  accept=".pdf,.docx,.txt"
                />
                <div className="flex flex-col items-center gap-2">
                  <div className="w-10 h-10 rounded-full bg-selected flex items-center justify-center text-primary">
                    <Upload className="w-5 h-5" />
                  </div>
                  <div className="text-xs font-bold text-text-primary">Click to select files or drag and drop</div>
                  <div className="text-[11px] text-text-muted">PDF, DOCX, TXT up to 15MB each (Multi-file batch enabled)</div>
                </div>
              </div>

              {files.length > 0 && (
                <div className="mt-4 space-y-2 max-h-40 overflow-y-auto">
                  <div className="text-xs font-bold text-text-primary">{files.length} candidate resumes staged:</div>
                  {files.map((f, i) => (
                    <div key={i} className="flex items-center justify-between text-xs p-2 bg-surface-muted rounded border border-border">
                      <div className="flex items-center gap-2 truncate">
                        <FileText className="w-3.5 h-3.5 text-secondary shrink-0" />
                        <span className="truncate">{f.name}</span>
                      </div>
                      <span className="text-[10px] text-text-muted shrink-0">{(f.size / 1024).toFixed(1)} KB</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <button
              onClick={handleStartAnalysis}
              disabled={isLoading || files.length === 0}
              className={`w-full py-2.5 px-4 rounded-lg text-xs font-bold text-white transition-all flex items-center justify-center gap-2 ${
                isLoading || files.length === 0
                  ? "bg-text-muted/50 cursor-not-allowed"
                  : "bg-primary hover:bg-primary-hover shadow-sm"
              }`}
            >
              {isLoading ? (
                <>
                  <Clock className="w-4 h-4 animate-spin text-white" />
                  <span>Executing Multi-Candidate Hybrid Analysis...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 text-yellow-300" />
                  <span>Compare All Candidates ({files.length > 0 ? files.length : "Select Files"})</span>
                </>
              )}
            </button>
          </div>
        </div>
      )}

      {/* STAGE 2 & 3: Results, Comparative Matrix, and Evidence */}
      {stage >= 2 && analysisResults && selectedCandidate && (
        <div className="space-y-6">
          {/* Aggregate Batch Stats Cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-surface p-4 rounded-lg border border-border shadow-xs">
              <div className="flex items-center justify-between">
                <div className="text-xs text-text-secondary font-medium">Candidates Analyzed</div>
                <Users className="w-4 h-4 text-secondary" />
              </div>
              <div className="text-xl font-bold text-text-primary">{totalCandidates}</div>
              <div className="text-[10px] text-text-muted">Batch screened simultaneously</div>
            </div>

            <div className="bg-surface p-4 rounded-lg border border-border shadow-xs">
              <div className="flex items-center justify-between">
                <div className="text-xs text-text-secondary font-medium">Average Match Score</div>
                <BarChart2 className="w-4 h-4 text-secondary" />
              </div>
              <div className="text-xl font-bold text-text-primary">{averageScore}/100</div>
              <div className="text-[10px] text-text-muted">Weighted requirement formula</div>
            </div>

            <div className="bg-surface p-4 rounded-lg border border-border shadow-xs">
              <div className="flex items-center justify-between">
                <div className="text-xs text-text-secondary font-medium">Top Candidate</div>
                <Award className="w-4 h-4 text-amber-500" />
              </div>
              <div className="text-base font-bold text-text-primary truncate">
                {topCandidate ? topCandidate.candidateName : "None"}
              </div>
              <div className="text-[10px] text-text-muted">{topCandidate ? `${topCandidate.atsScore}/100 score` : ""}</div>
            </div>

            <div className="bg-surface p-4 rounded-lg border border-border shadow-xs">
              <div className="flex items-center justify-between">
                <div className="text-xs text-text-secondary font-medium">Primary Pool Gaps</div>
                <ShieldCheck className="w-4 h-4 text-warning" />
              </div>
              <div className="text-xs font-bold text-text-primary truncate">
                {poolMissingSkills.length > 0 ? poolMissingSkills.slice(0, 2).join(", ") : "None Detected"}
              </div>
              <div className="text-[10px] text-text-muted">{poolMissingSkills.length} unverified requirements</div>
            </div>
          </div>

          {/* ALL CANDIDATES RANKING & COMPARISON TABLE */}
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
                  startNewAnalysis();
                  setStage(1);
                  setFiles([]);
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
                          <div className="flex flex-wrap gap-1 max-w-xs">
                            {cand.matchedSkills.slice(0, 4).map((s, si) => (
                              <span key={si} className="px-1.5 py-0.5 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded text-[10px]">
                                {s}
                              </span>
                            ))}
                            {cand.matchedSkills.length > 4 && (
                              <span className="text-[10px] text-text-muted">+{cand.matchedSkills.length - 4}</span>
                            )}
                          </div>
                        </td>
                        <td className="py-3.5 px-3">
                          <div className="flex flex-wrap gap-1 max-w-xs">
                            {cand.missingSkills.slice(0, 3).map((s, si) => (
                              <span key={si} className="px-1.5 py-0.5 bg-rose-50 text-rose-700 border border-rose-200 rounded text-[10px]">
                                {s}
                              </span>
                            ))}
                            {cand.missingSkills.length === 0 && (
                              <span className="text-[10px] text-success font-semibold">None</span>
                            )}
                          </div>
                        </td>
                        <td className="py-3.5 px-3 text-right">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedCandidateIndex(idx);
                              setStage(3);
                            }}
                            className={`px-2.5 py-1 text-xs font-bold rounded-lg border transition-colors ${
                              isSelected
                                ? "bg-primary text-white border-primary"
                                : "bg-surface hover:bg-surface-muted text-text-primary border-border"
                            }`}
                          >
                            Inspect Evidence
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* INDIVIDUAL CANDIDATE EVIDENCE INSPECTION (Stage 3) */}
          <div className="bg-surface p-6 rounded-lg border border-border shadow-sm space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border pb-4">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-lg font-bold text-text-primary">{selectedCandidate.candidateName}</h3>
                  <span className="px-2 py-0.5 bg-selected text-primary rounded-full text-xs font-bold">
                    Rank #{selectedCandidate.rank}
                  </span>
                </div>
                <p className="text-xs text-text-secondary">Source File: {selectedCandidate.filename}</p>
              </div>

              <div className="flex items-center gap-3">
                <div className="text-right">
                  <div className="text-xs text-text-secondary">Documented Skill Coverage</div>
                  <div className="text-lg font-bold text-secondary">{selectedCandidate.skillCoveragePct}%</div>
                </div>
                <div className="w-px h-8 bg-border"></div>
                <div className="text-right">
                  <div className="text-xs text-text-secondary">ATS Compatibility</div>
                  <div className="text-lg font-bold text-primary">{selectedCandidate.atsScore}/100</div>
                </div>
              </div>
            </div>

            {/* Evidence Filter Tabs */}
            <div className="flex items-center justify-between border-b border-border pb-2">
              <h4 className="text-sm font-bold text-text-primary">Requirement Verification Matrix</h4>
              <div className="flex items-center gap-1 bg-surface-muted p-1 rounded-lg text-xs">
                {["all", "verified", "missing"].map((tab) => (
                  <button
                    key={tab}
                    onClick={() => setActiveEvidenceFilter(tab)}
                    className={`px-3 py-1 rounded-md capitalize font-semibold transition-colors ${
                      activeEvidenceFilter === tab
                        ? "bg-surface text-text-primary shadow-xs"
                        : "text-text-muted hover:text-text-primary"
                    }`}
                  >
                    {tab}
                  </button>
                ))}
              </div>
            </div>

            {/* Matrix Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-border text-text-muted font-semibold">
                    <th className="py-2.5 px-3">Requirement</th>
                    <th className="py-2.5 px-3">Importance</th>
                    <th className="py-2.5 px-3">Evidence Status</th>
                    <th className="py-2.5 px-3">Source Excerpt</th>
                    <th className="py-2.5 px-3 text-right">Confidence</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {selectedCandidate.requirementEvidence
                    .filter((item) => {
                      if (activeEvidenceFilter === "verified") return item.status === "explicitly_documented";
                      if (activeEvidenceFilter === "missing") return item.status === "not_found";
                      return true;
                    })
                    .map((item, idx) => (
                      <tr key={idx} className="hover:bg-surface-muted/30 transition-colors">
                        <td className="py-3 px-3 font-bold text-text-primary">{item.requirement}</td>
                        <td className="py-3 px-3 uppercase text-[10px] font-semibold text-text-secondary">
                          {item.importance}
                        </td>
                        <td className="py-3 px-3">
                          {item.status === "explicitly_documented" ? (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                              <CheckCircle2 className="w-3 h-3" /> Documented
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-semibold bg-rose-50 text-rose-700 border border-rose-200">
                              <AlertCircle className="w-3 h-3" /> Not Found
                            </span>
                          )}
                        </td>
                        <td className="py-3 px-3 max-w-md font-mono text-[11px] text-text-secondary">
                          "{item.excerpt}"
                        </td>
                        <td className="py-3 px-3 text-right font-bold text-text-primary">
                          {item.confidence > 0 ? `${item.confidence.toFixed(0)}%` : "0%"}
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>

            {/* Disclaimer */}
            <div className="p-3 bg-surface-muted/50 rounded-lg border border-border text-xs text-text-secondary flex items-start gap-2">
              <ShieldCheck className="w-4 h-4 text-secondary shrink-0 mt-0.5" />
              <span>
                <strong>Evidence Disclosure</strong>: Absence of resume documentation is not proof of missing capability. Candidate self-assessment guidelines recommend updating projects to explicitly demonstrate missing requirements.
              </span>
            </div>
          </div>
        </div>
      )}

      {/* RESUME MANAGEMENT & VERSIONS MODAL */}
      {showResumeManager && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <div className="bg-surface rounded-xl border border-border shadow-2xl max-w-3xl w-full max-h-[85vh] flex flex-col overflow-hidden">
            <div className="p-4 border-b border-border flex items-center justify-between bg-surface-muted/30">
              <div className="flex items-center gap-2">
                <GitCompare className="w-4 h-4 text-primary" />
                <h3 className="text-sm font-bold text-text-primary">My Resumes & Version Manager</h3>
              </div>
              <button
                onClick={() => setShowResumeManager(false)}
                className="text-xs text-text-muted hover:text-text-primary font-bold px-2 py-1"
              >
                ✕ Close
              </button>
            </div>

            {/* Tabs */}
            <div className="flex border-b border-border px-4 text-xs font-semibold bg-surface">
              <button
                onClick={() => setManagerTab("list")}
                className={`py-3 px-3 border-b-2 transition-colors ${
                  managerTab === "list" ? "border-primary text-primary" : "border-transparent text-text-muted hover:text-text-primary"
                }`}
              >
                All Resumes ({workspaceResumes.length})
              </button>
              <button
                onClick={() => setManagerTab("upload")}
                className={`py-3 px-3 border-b-2 transition-colors ${
                  managerTab === "upload" ? "border-primary text-primary" : "border-transparent text-text-muted hover:text-text-primary"
                }`}
              >
                Upload New Version
              </button>
              <button
                onClick={() => setManagerTab("compare")}
                className={`py-3 px-3 border-b-2 transition-colors ${
                  managerTab === "compare" ? "border-primary text-primary" : "border-transparent text-text-muted hover:text-text-primary"
                }`}
              >
                Compare Versions
              </button>
              <button
                onClick={() => setManagerTab("improve")}
                className={`py-3 px-3 border-b-2 transition-colors ${
                  managerTab === "improve" ? "border-primary text-primary" : "border-transparent text-text-muted hover:text-text-primary"
                }`}
              >
                Improvement Assistant
              </button>
            </div>

            {/* Tab Body */}
            <div className="p-6 overflow-y-auto flex-1 space-y-4 text-xs">
              {/* LIST TAB */}
              {managerTab === "list" && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-text-secondary">Managed resume documents in current workspace</span>
                    <button
                      onClick={loadWorkspaceResumes}
                      className="flex items-center gap-1 text-[11px] text-secondary hover:underline"
                    >
                      <RefreshCw className="w-3 h-3" /> Refresh
                    </button>
                  </div>

                  {loadingResumes ? (
                    <div className="text-center py-8 text-text-muted">Loading resumes...</div>
                  ) : workspaceResumes.length === 0 ? (
                    <div className="text-center py-8 text-text-muted border border-dashed border-border rounded-lg">
                      No resumes uploaded in this workspace yet. Upload your first resume in Stage 1.
                    </div>
                  ) : (
                    <div className="divide-y divide-border border border-border rounded-lg overflow-hidden">
                      {workspaceResumes.map((doc) => (
                        <div key={doc.id} className="p-3.5 hover:bg-surface-muted/40 transition-colors flex items-center justify-between gap-4">
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-bold text-text-primary">{doc.filename}</span>
                              <span className="px-1.5 py-0.2 bg-secondary/10 text-secondary rounded text-[10px] font-bold">
                                Version {doc.version}
                              </span>
                              {doc.is_primary && (
                                <span className="px-1.5 py-0.2 bg-emerald-50 text-emerald-700 rounded text-[10px] font-bold border border-emerald-200">
                                  Active Primary
                                </span>
                              )}
                            </div>
                            {doc.change_notes && (
                              <div className="text-[11px] text-text-muted mt-0.5">Notes: {doc.change_notes}</div>
                            )}
                            <div className="flex flex-wrap gap-1 mt-2">
                              {(doc.extracted_skills || []).slice(0, 6).map((sk: string, i: number) => (
                                <span key={i} className="px-1.5 py-0.5 bg-surface-muted text-text-secondary rounded text-[10px]">
                                  {sk}
                                </span>
                              ))}
                              {(doc.extracted_skills || []).length > 6 && (
                                <span className="text-[10px] text-text-muted">+{doc.extracted_skills.length - 6} more</span>
                              )}
                            </div>
                          </div>
                          <div className="text-right text-[11px] text-text-muted shrink-0">
                            <div>{(doc.file_size_kb || 0).toFixed(1)} KB</div>
                            <div>{new Date(doc.upload_date).toLocaleDateString()}</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* UPLOAD NEW VERSION TAB */}
              {managerTab === "upload" && (
                <div className="space-y-4 max-w-lg mx-auto py-2">
                  <h4 className="font-bold text-text-primary text-sm">Upload New Resume Version</h4>
                  <p className="text-xs text-text-secondary">
                    Preserve historical versions while updating your profile. Changes in skills and requirement coverage are tracked automatically.
                  </p>

                  <div className="space-y-3">
                    <div>
                      <label className="block text-xs font-semibold text-text-secondary mb-1">Select Base Document to Update</label>
                      <select
                        value={versionParentId}
                        onChange={(e) => setVersionParentId(e.target.value)}
                        className="w-full text-xs p-2.5 bg-surface border border-border rounded-lg text-text-primary"
                      >
                        {workspaceResumes.map((r) => (
                          <option key={r.id} value={r.id}>
                            {r.filename} (v{r.version})
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-text-secondary mb-1">Select Updated File (.pdf, .docx, .txt)</label>
                      <input
                        type="file"
                        onChange={(e) => setVersionFile(e.target.files ? e.target.files[0] : null)}
                        className="w-full text-xs p-2 bg-surface border border-border rounded-lg"
                        accept=".pdf,.docx,.txt"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-text-secondary mb-1">Change Notes (Optional)</label>
                      <input
                        type="text"
                        value={changeNotes}
                        onChange={(e) => setChangeNotes(e.target.value)}
                        placeholder="e.g. Added AWS EKS project and FastAPI production metrics"
                        className="w-full text-xs p-2.5 bg-surface border border-border rounded-lg"
                      />
                    </div>

                    <button
                      onClick={async () => {
                        if (!versionFile || !versionParentId) return;
                        try {
                          const res = await uploadResumeVersionAPI(versionFile, versionParentId, changeNotes, workspaceId);
                          setUploadVersionSuccess(res);
                          loadWorkspaceResumes();
                        } catch (err: any) {
                          alert(err.message);
                        }
                      }}
                      disabled={!versionFile || !versionParentId}
                      className="w-full py-2.5 bg-primary hover:bg-primary-hover text-white rounded-lg font-bold disabled:opacity-50 transition-colors"
                    >
                      Save Version & Re-Index
                    </button>

                    {uploadVersionSuccess && (
                      <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-lg text-xs space-y-1">
                        <div className="font-bold">✓ Version {uploadVersionSuccess.version} indexed successfully!</div>
                        <div>Added Skills: {uploadVersionSuccess.added_skills?.join(", ") || "None"}</div>
                        <div>Removed Skills: {uploadVersionSuccess.removed_skills?.join(", ") || "None"}</div>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* COMPARE TAB */}
              {managerTab === "compare" && (
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-text-secondary mb-1">Version A (Baseline)</label>
                      <select
                        value={compareDocId1}
                        onChange={(e) => setCompareDocId1(e.target.value)}
                        className="w-full text-xs p-2 bg-surface border border-border rounded-lg"
                      >
                        {workspaceResumes.map((r) => (
                          <option key={r.id} value={r.id}>{r.filename} (v{r.version})</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-text-secondary mb-1">Version B (Updated)</label>
                      <select
                        value={compareDocId2}
                        onChange={(e) => setCompareDocId2(e.target.value)}
                        className="w-full text-xs p-2 bg-surface border border-border rounded-lg"
                      >
                        {workspaceResumes.map((r) => (
                          <option key={r.id} value={r.id}>{r.filename} (v{r.version})</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <button
                    onClick={handleRunComparison}
                    disabled={comparing || !compareDocId1 || !compareDocId2}
                    className="w-full py-2 bg-secondary hover:bg-secondary/90 text-white font-bold rounded-lg disabled:opacity-50"
                  >
                    {comparing ? "Comparing Documents..." : "Compare Selected Versions"}
                  </button>

                  {comparisonResult && (
                    <div className="p-4 bg-surface-muted/40 border border-border rounded-lg space-y-3">
                      <div className="flex items-center justify-between font-bold text-text-primary text-sm border-b border-border pb-2">
                        <span>Comparison Outcome</span>
                        <span className="text-secondary">Coverage Delta: +{comparisonResult.coverage_delta}%</span>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <div className="font-semibold text-success">Newly Added Competencies (+{comparisonResult.added_skills.length})</div>
                          <div className="flex flex-wrap gap-1 mt-1">
                            {comparisonResult.added_skills.length > 0 ? (
                              comparisonResult.added_skills.map((s: string, i: number) => (
                                <span key={i} className="px-1.5 py-0.5 bg-emerald-50 text-emerald-700 rounded text-[10px]">
                                  {s}
                                </span>
                              ))
                            ) : (
                              <span className="text-text-muted">None</span>
                            )}
                          </div>
                        </div>

                        <div>
                          <div className="font-semibold text-warning">Removed Competencies (-{comparisonResult.removed_skills.length})</div>
                          <div className="flex flex-wrap gap-1 mt-1">
                            {comparisonResult.removed_skills.length > 0 ? (
                              comparisonResult.removed_skills.map((s: string, i: number) => (
                                <span key={i} className="px-1.5 py-0.5 bg-rose-50 text-rose-700 rounded text-[10px]">
                                  {s}
                                </span>
                              ))
                            ) : (
                              <span className="text-text-muted">None</span>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* IMPROVE TAB */}
              {managerTab === "improve" && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-4">
                    <div className="flex-1">
                      <label className="block text-xs font-semibold text-text-secondary mb-1">Select Resume to Improve</label>
                      <select
                        value={improveDocId}
                        onChange={(e) => setImproveDocId(e.target.value)}
                        className="w-full text-xs p-2 bg-surface border border-border rounded-lg"
                      >
                        {workspaceResumes.map((r) => (
                          <option key={r.id} value={r.id}>{r.filename} (v{r.version})</option>
                        ))}
                      </select>
                    </div>
                    <button
                      onClick={handleRunImprovement}
                      disabled={improving || !improveDocId}
                      className="mt-5 px-4 py-2 bg-primary hover:bg-primary-hover text-white font-bold rounded-lg disabled:opacity-50"
                    >
                      {improving ? "Analyzing Gaps..." : "Audit Gaps & Generate Suggestions"}
                    </button>
                  </div>

                  {improveResult && (
                    <div className="space-y-3">
                      <div className="font-bold text-text-primary text-sm">Evidence-Grounded Improvement Recommendations</div>
                      <div className="space-y-2">
                        {improveResult.suggestions.map((s: any, idx: number) => (
                          <div key={idx} className="p-3 bg-surface-muted/50 border border-border rounded-lg space-y-1">
                            <div className="flex items-center justify-between">
                              <span className="font-bold text-text-primary">{s.category}</span>
                              <span className="text-[10px] text-amber-700 font-semibold bg-amber-50 px-1.5 py-0.5 rounded border border-amber-200">
                                Placeholder Required
                              </span>
                            </div>
                            <p className="text-[11px] text-text-secondary">{s.issue}</p>
                            <div className="p-2 bg-surface rounded border border-border font-mono text-[11px] text-text-primary">
                              {s.recommendation}
                            </div>
                          </div>
                        ))}
                      </div>

                      <button
                        onClick={handleGenerateDraft}
                        className="w-full py-2 bg-secondary text-white font-bold rounded-lg"
                      >
                        Generate ATS-Formatted Updated Resume Draft
                      </button>

                      {generatedDraft && (
                        <div className="space-y-2 pt-2">
                          <div className="flex items-center justify-between font-bold text-text-primary">
                            <span>Updated Resume Draft (Markdown ATS)</span>
                            <button
                              onClick={() => {
                                navigator.clipboard.writeText(generatedDraft);
                                setCopiedDraft(true);
                                setTimeout(() => setCopiedDraft(false), 2000);
                              }}
                              className="flex items-center gap-1 text-xs text-secondary hover:underline"
                            >
                              {copiedDraft ? <Check className="w-3.5 h-3.5 text-success" /> : <Copy className="w-3.5 h-3.5" />}
                              <span>{copiedDraft ? "Copied!" : "Copy Markdown"}</span>
                            </button>
                          </div>
                          <pre className="p-3 bg-surface-muted rounded-lg border border-border text-[11px] font-mono whitespace-pre-wrap max-h-48 overflow-y-auto">
                            {generatedDraft}
                          </pre>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

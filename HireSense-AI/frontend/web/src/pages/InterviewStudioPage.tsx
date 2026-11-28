import React, { useState, useEffect } from "react";
import { HelpCircle, FileDown, CheckCircle2, Sparkles, BookOpen, Loader2, AlertCircle } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useWorkspace } from "../context/WorkspaceContext";
import { listAnalysesAPI, getAnalysisAPI } from "../services/api";

interface InterviewQuestion {
  category: string;
  question: string;
  expectedConcepts: string;
  groundedSource: string;
}

export const InterviewStudioPage: React.FC = () => {
  const { activeWorkspace } = useAuth();
  const { activeAnalysis } = useWorkspace();
  const workspaceId = activeWorkspace?.id || "default";

  const [questions, setQuestions] = useState<InterviewQuestion[]>([]);
  const [selectedCandidateName, setSelectedCandidateName] = useState("");
  const [candidateNames, setCandidateNames] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const buildQuestionsFromAnalysis = (results: any[], candidateName?: string) => {
    // Collect all candidates
    const names = results.map((r: any) => r.candidateName || "Unknown");
    setCandidateNames(names);

    // Find candidate data (use first if no specific one selected)
    const targetName = candidateName || names[0] || "";
    setSelectedCandidateName(targetName);
    const cand = results.find((r: any) => r.candidateName === targetName) || results[0];
    if (!cand) {
      setQuestions([]);
      return;
    }

    const generatedQuestions: InterviewQuestion[] = [];

    // Pull interview questions from analysis data if available
    if (cand.interviewQuestions && cand.interviewQuestions.length > 0) {
      for (const q of cand.interviewQuestions) {
        generatedQuestions.push({
          category: q.category || "Technical Verification",
          question: q.question,
          expectedConcepts: q.expectedConcepts || "Practical hands-on implementation and system trade-offs.",
          groundedSource: q.source || "Documented Resume Skills",
        });
      }
    }

    // Generate questions from matched skills
    const matchedSkills = cand.matchedSkills || [];
    const missingSkills = cand.missingSkills || [];

    if (matchedSkills.length > 0 && generatedQuestions.length < 6) {
      const topMatched = matchedSkills.slice(0, Math.min(3, 6 - generatedQuestions.length));
      for (const skill of topMatched) {
        generatedQuestions.push({
          category: "Technical Competency Verification",
          question: `Your resume documents experience with ${skill}. Can you describe a specific production scenario where you applied ${skill}, the challenges you faced, and the measurable outcome?`,
          expectedConcepts: `Practical ${skill} implementation, production deployment, performance metrics, debugging strategies.`,
          groundedSource: `Resume Evidence: ${skill} (Documented)`,
        });
      }
    }

    // Generate gap clarification questions
    if (missingSkills.length > 0 && generatedQuestions.length < 8) {
      const topMissing = missingSkills.slice(0, Math.min(2, 8 - generatedQuestions.length));
      for (const skill of topMissing) {
        generatedQuestions.push({
          category: "Competency Gap Clarification",
          question: `The target role requires ${skill}, which is not explicitly documented on your resume. Do you have transferable experience or projects involving ${skill} that weren't listed?`,
          expectedConcepts: `Transferable experience, related tooling, learning trajectory, adjacent competencies.`,
          groundedSource: `Job Requirement Gap: ${skill}`,
        });
      }
    }

    // If absolutely no data to work from
    if (generatedQuestions.length === 0) {
      generatedQuestions.push({
        category: "General Assessment",
        question: "Tell us about your most significant technical project and the engineering decisions you made.",
        expectedConcepts: "Architecture choices, trade-offs, scalability considerations, measurable impact.",
        groundedSource: "General Interview Framework",
      });
    }

    setQuestions(generatedQuestions);
  };

  const loadInterviewData = async () => {
    setIsLoading(true);

    // First try active analysis
    if (activeAnalysis && activeAnalysis.results && activeAnalysis.results.length > 0) {
      buildQuestionsFromAnalysis(activeAnalysis.results);
      setIsLoading(false);
      return;
    }

    // Fallback: load latest saved analysis
    try {
      const analysesList = await listAnalysesAPI(workspaceId);
      if (analysesList.length > 0) {
        const full = await getAnalysisAPI(analysesList[0].id);
        if (full && full.results && full.results.length > 0) {
          buildQuestionsFromAnalysis(full.results);
          setIsLoading(false);
          return;
        }
      }
    } catch (err) {
      console.warn("Could not load analyses for interview:", err);
    }

    // No data
    setQuestions([]);
    setCandidateNames([]);
    setIsLoading(false);
  };

  useEffect(() => {
    loadInterviewData();
  }, [workspaceId, activeAnalysis]);

  const handleCandidateChange = (name: string) => {
    if (activeAnalysis && activeAnalysis.results) {
      buildQuestionsFromAnalysis(activeAnalysis.results, name);
    }
  };

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-6">
      {/* Banner */}
      <div className="bg-surface p-6 rounded-lg border border-border shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-bold text-text-primary">Interview Intelligence Studio</h2>
          <p className="text-xs text-text-secondary">
            Personalized, project-grounded technical questions and human evaluation guides. Zero generic trivia.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {candidateNames.length > 1 && (
            <select
              value={selectedCandidateName}
              onChange={(e) => handleCandidateChange(e.target.value)}
              className="text-xs p-1.5 bg-surface border border-border rounded-lg text-text-primary"
            >
              {candidateNames.map((name, i) => (
                <option key={i} value={name}>{name}</option>
              ))}
            </select>
          )}
          <button className="flex items-center gap-1.5 px-4 py-2 bg-primary hover:bg-primary-hover text-white text-xs font-semibold rounded-lg shadow-sm transition-colors">
            <FileDown className="w-3.5 h-3.5" />
            <span>Export Interview Guide</span>
          </button>
        </div>
      </div>

      {/* Loading / Empty / Questions */}
      {isLoading ? (
        <div className="bg-surface p-12 rounded-lg border border-border text-center">
          <Loader2 className="w-6 h-6 text-secondary animate-spin mx-auto mb-2" />
          <span className="text-xs text-text-muted">Loading interview data from analyses...</span>
        </div>
      ) : questions.length === 0 ? (
        <div className="bg-surface p-12 rounded-xl border border-dashed border-border text-center space-y-3">
          <BookOpen className="w-8 h-8 text-text-muted mx-auto opacity-50" />
          <div className="text-sm font-semibold text-text-primary">No Interview Questions Available</div>
          <p className="text-xs text-text-secondary max-w-md mx-auto">
            Complete a resume analysis in <strong>Resume Intelligence</strong> to generate personalized,
            evidence-grounded interview questions based on documented skills and requirement gaps.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {selectedCandidateName && (
            <div className="text-xs text-text-secondary">
              Generating questions for: <strong className="text-text-primary">{selectedCandidateName}</strong> • {questions.length} questions prepared
            </div>
          )}
          {questions.map((q, idx) => (
            <div key={idx} className="bg-surface p-6 rounded-lg border border-border shadow-sm space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wider text-secondary px-2.5 py-0.5 rounded bg-selected">
                  {q.category}
                </span>
                <span className="text-[11px] text-text-muted">Question {idx + 1} of {questions.length}</span>
              </div>

              <p className="text-sm font-semibold text-text-primary leading-relaxed">
                "{q.question}"
              </p>

              <div className="pt-2 border-t border-border grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                <div className="space-y-1">
                  <span className="font-semibold text-text-secondary">Expected Core Concepts:</span>
                  <p className="text-[11px] text-text-muted leading-relaxed">{q.expectedConcepts}</p>
                </div>

                <div className="space-y-1">
                  <span className="font-semibold text-text-secondary">Evidence Grounding Source:</span>
                  <p className="text-[11px] text-secondary font-mono leading-relaxed">{q.groundedSource}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

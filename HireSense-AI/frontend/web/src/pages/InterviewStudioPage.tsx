import React, { useState } from "react";
import { HelpCircle, FileDown, CheckCircle2, Sparkles, BookOpen } from "lucide-react";

export const InterviewStudioPage: React.FC = () => {
  const [selectedRole, setSelectedRole] = useState("Principal AI Architect");

  const questions = [
    {
      category: "Project Architecture & System Design",
      question:
        "In your TalentVerity AI platform, you implemented Reciprocal Rank Fusion (RRF) over BM25 and dense embeddings. What trade-offs did you observe in retrieval latency vs recall, and why did you choose k=60?",
      expectedConcepts:
        "Reciprocal Rank Fusion formula, score normalization challenges, sparse vs dense failure modes, CPU latency budgets.",
      groundedSource: "Resume Projects: TalentVerity AI",
    },
    {
      category: "Hands-on Technical Tooling",
      question:
        "You documented production experience deploying high-concurrency FastAPI microservices on AWS EKS. How did you structure your Docker multi-stage builds and ASGI worker threads to handle spike traffic?",
      expectedConcepts:
        "Gunicorn with UvicornWorker, async non-blocking I/O, horizontal pod autoscaling, connection pooling.",
      groundedSource: "Resume Experience: TechVerity Systems",
    },
    {
      category: "Practical Scenario & Engineering Challenge",
      question:
        "A core role responsibility is to lead the architectural evolution of verified retrieval. If a retrieved document contains subtle indirect prompt injection attempting to override scoring, how would you protect the system?",
      expectedConcepts:
        "Input sanitization, treating retrieved text as untrusted data, separating retrieval context from system instructions, deterministic citation verifiers.",
      groundedSource: "Job Responsibility: Architectural Evolution",
    },
    {
      category: "Competency Clarification",
      question:
        "The target role requires MLOps and automated pipeline monitoring, which is not explicitly detailed on your resume. Have you set up automated retraining loops or model registry workflows in any recent projects?",
      expectedConcepts:
        "Transferable CI/CD experience, data drift monitoring, automated unit and integration tests.",
      groundedSource: "Job Requirement Gap: MLOps",
    },
  ];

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

        <button className="flex items-center gap-1.5 px-4 py-2 bg-primary hover:bg-primary-hover text-white text-xs font-semibold rounded-lg shadow-sm transition-colors">
          <FileDown className="w-3.5 h-3.5" />
          <span>Export Interview Guide</span>
        </button>
      </div>

      {/* Questions List */}
      <div className="space-y-4">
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
    </div>
  );
};

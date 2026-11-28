import React, { useState } from "react";
import {
  BookOpen,
  CheckCircle2,
  Circle,
  Sparkles,
  ShieldCheck,
  FileText,
  Database,
  Compass,
  Briefcase,
  Users,
  BarChart2,
  Award,
  AlertCircle,
  HelpCircle,
  ChevronDown,
  ChevronUp,
  ArrowRight,
  ExternalLink,
  Search,
  Check,
  X,
  Target,
  RefreshCw,
} from "lucide-react";
import { NavigationTab } from "../types";
import { useWorkspace } from "../context/WorkspaceContext";

interface HelpGuidePageProps {
  onNavigate: (tab: NavigationTab) => void;
}

export const HelpGuidePage: React.FC<HelpGuidePageProps> = ({ onNavigate }) => {
  const { onboardingProgress, dismissOnboarding, refreshOnboarding } = useWorkspace();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedModuleGuide, setSelectedModuleGuide] = useState<string>("resumes");
  const [expandedFaq, setExpandedFaq] = useState<number | null>(null);

  const steps = onboardingProgress?.steps || [
    { id: "step_account", title: "Create an account", completed: true },
    { id: "step_workspace", title: "Create or select a workspace", completed: true },
    { id: "step_resume", title: "Upload your first resume", completed: false },
    { id: "step_job", title: "Upload or configure a job description", completed: false },
    { id: "step_analysis", "title": "Complete your first resume analysis", completed: false },
    { id: "step_agent", title: "Ask the Agent Workspace a question", completed: false },
    { id: "step_career", title: "Generate a career development plan", completed: false },
    { id: "step_report", title: "Export your first report", completed: false },
  ];

  const completedCount = onboardingProgress?.completed_count || steps.filter((s) => s.completed).length;
  const pctComplete = onboardingProgress?.pct_complete || Math.round((completedCount / steps.length) * 100);

  const moduleGuides = [
    {
      id: "resumes",
      title: "Resume Intelligence",
      icon: FileText,
      targetTab: "resumes" as NavigationTab,
      badge: "Core Workflow",
      summary: "Three-stage requirement-to-evidence candidate screening and comparative ranking.",
      whoUses: "Recruiters evaluating candidate batches; job seekers performing self-assessments.",
      requiredInputs: "Target position title, job description with required skills, 1 or more PDF/DOCX resumes.",
      instructions: [
        "Navigate to Resume Intelligence from the sidebar.",
        "Enter or customize the target job title and paste the full job description.",
        "Click 'Select Files' to batch upload candidate resumes.",
        "Click 'Compare All Candidates' to execute the hybrid matching and requirement verification pipeline.",
        "Review the comparative rankings table and click 'Inspect Evidence' on any candidate for detailed requirement citations.",
        "Use 'My Resumes & Versions' in the toolbar to upload updated resume drafts, compare versions, and audit gaps.",
      ],
      expectedOutputs: "ATS compatibility score (0-100), skill coverage percentage, requirement verification matrix with documented excerpts, and grounded interview questions.",
      limitations: "Heuristic ATS compatibility scores provide factual evidence mapping and do not represent hiring probabilities or replace human judgment.",
    },
    {
      id: "agent",
      title: "Agent Workspace",
      icon: Sparkles,
      targetTab: "agent" as NavigationTab,
      badge: "Grounded RAG",
      summary: "Conversational document intelligence backed by verifiable source citations.",
      whoUses: "Hiring managers inquiring about specific candidate claims; engineers auditing resume alignment.",
      requiredInputs: "Uploaded resumes and job descriptions within the active workspace.",
      instructions: [
        "Open Agent Workspace from the top navigation or sidebar.",
        "Verify your active workspace and indexed documents in the top context bar.",
        "Type your question or click a suggested prompt (e.g. 'What evidence supports Python and AWS experience?').",
        "Inspect the returned answer alongside the agentic execution stages.",
        "Click any citation button to view the verbatim substring excerpt and confidence score.",
      ],
      expectedOutputs: "Synthesized answers strictly grounded in workspace document text with zero external hallucination.",
      limitations: "If documents do not contain evidence answering your question, the system clearly discloses missing records rather than fabricating answers.",
    },
    {
      id: "knowledge",
      title: "Knowledge Base",
      icon: Database,
      targetTab: "knowledge" as NavigationTab,
      badge: "Document Vault",
      summary: "Persistent workspace document repository and versioned retrieval index.",
      whoUses: "Teams maintaining centralized resume pools, candidate portfolios, and job specifications.",
      requiredInputs: "Files in PDF, DOCX, TXT, or MD format (up to 15MB each).",
      instructions: [
        "Upload documents to populate the workspace retrieval index.",
        "Review indexing status, SHA-256 cryptographic fingerprints, and character counts.",
        "Delete obsolete documents to remove them from future agent queries and analyses.",
      ],
      expectedOutputs: "Structured document metadata records and chunked text segments ready for hybrid BM25 and dense retrieval.",
      limitations: "Scanned image-only PDFs without OCR text layers cannot be indexed. Ensure uploaded PDFs contain selectable text.",
    },
    {
      id: "career",
      title: "Career Intelligence",
      icon: Compass,
      targetTab: "career" as NavigationTab,
      badge: "Career Planning",
      summary: "Verified market opportunities and career roadmaps matched against your verified skills.",
      whoUses: "Professionals seeking career progression, career transition, or skill upgrade guidance.",
      requiredInputs: "Configured target role, experience preferences, and an uploaded resume.",
      instructions: [
        "Select your desired target role, experience level, and remote preferences.",
        "Review matched opportunities calculated against your actual resume skills.",
        "Identify high-priority competency gaps to guide your professional development roadmap.",
      ],
      expectedOutputs: "Documented compatibility percentages, identified requirement gaps, and compensation benchmarks.",
      limitations: "Opportunities reflect empirical partner and job board listings. Salary figures represent market ranges.",
    },
    {
      id: "recruitment",
      title: "Recruitment Evidence",
      icon: Briefcase,
      targetTab: "recruitment" as NavigationTab,
      badge: "Fair Hiring",
      summary: "Neutral, requirement-level verification matrices for structured human review.",
      whoUses: "Hiring panels, interviewers, and compliance auditors.",
      requiredInputs: "Candidate resume and job requirement profile.",
      instructions: [
        "Review candidate qualification status item by item.",
        "Verify documented vs unverified claims using the neutral evidence matrix.",
        "Record human review notes without autonomous algorithmic filtering.",
      ],
      expectedOutputs: "Auditable qualification matrices satisfying non-discrimination and human-in-the-loop compliance standards.",
      limitations: "TalentVerity AI never autonomously rejects candidates.",
    },
    {
      id: "interview",
      title: "Interview Studio",
      icon: Users,
      targetTab: "interview" as NavigationTab,
      badge: "Interview Prep",
      summary: "Targeted technical interview questions grounded in verified candidate claims.",
      whoUses: "Technical interviewers and candidates preparing for technical evaluations.",
      requiredInputs: "Candidate resume experience and target job requirements.",
      instructions: [
        "Select a candidate and target job profile.",
        "Generate questions constructed from verified project claims and identified gaps.",
        "Review evaluation rubrics and expected concepts for each question.",
      ],
      expectedOutputs: "Probing technical questions with explicit scoring criteria and expected concepts.",
      limitations: "Interview questions focus on technical verification and system design trade-offs.",
    },
    {
      id: "analytics",
      title: "Market Analytics",
      icon: BarChart2,
      targetTab: "analytics" as NavigationTab,
      badge: "Labour Insights",
      summary: "Empirical skill frequencies and experience distributions across technical roles.",
      whoUses: "Talent acquisition leaders and workforce planning analysts.",
      requiredInputs: "Workspace job listings or verified benchmark datasets.",
      instructions: [
        "Inspect top demanded skills across AI architecture and engineering positions.",
        "Analyze experience requirement distributions to benchmark role seniorities.",
      ],
      expectedOutputs: "Empirical percentage frequencies of required skills and experience ranges.",
      limitations: "Statistics reflect empirical sample distributions from analyzed listings.",
    },
    {
      id: "evaluation",
      title: "AI Evaluation Dashboard",
      icon: Award,
      targetTab: "evaluation" as NavigationTab,
      badge: "RAG Benchmarks",
      summary: "Reproducible precision, recall, MRR, NDCG, and latency benchmarks.",
      whoUses: "AI engineers, data scientists, and technical evaluators.",
      requiredInputs: "Standard evaluation benchmark query suite.",
      instructions: [
        "Compare retrieval architectures: TF-IDF, BM25 Lexical, Dense Semantic, and Hybrid RRF.",
        "Inspect precision@5, recall@5, MRR, NDCG@5, and p95 retrieval latency.",
      ],
      expectedOutputs: "Empirical retrieval quality metrics demonstrating Hybrid RRF performance.",
      limitations: "Benchmarks represent offline evaluations on 100 held-out technical queries.",
    },
    {
      id: "reports",
      title: "Reporting Engine",
      icon: FileText,
      targetTab: "reports" as NavigationTab,
      badge: "Export & Audit",
      summary: "Comprehensive, exportable compliance, audit, and career reports.",
      whoUses: "Recruiters presenting to hiring managers; candidates documenting self-assessment.",
      requiredInputs: "Completed resume screening session.",
      instructions: [
        "Select a saved screening session.",
        "Choose report format: Recruiter Summary, Compliance Audit, or Candidate Roadmap.",
        "Click 'Export Report' to download formatted markdown/text documentation.",
      ],
      expectedOutputs: "Professional, structured reports citing verifiable document sources.",
      limitations: "Reports reflect analyzed document state at time of export.",
    },
  ];

  const currentGuide = moduleGuides.find((g) => g.id === selectedModuleGuide) || moduleGuides[0];

  const filteredGuides = moduleGuides.filter(
    (g) =>
      g.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      g.summary.toLowerCase().includes(searchQuery.toLowerCase()) ||
      g.whoUses.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const faqs = [
    {
      q: "Why does TalentVerity report 'Missing Requirements' instead of assuming skills?",
      a: "TalentVerity operates on strict evidence-grounding standards. If a required capability is not explicitly documented in the candidate's resume text, it is flagged as unverified. This ensures that hiring decisions and self-assessments rely exclusively on verified facts rather than algorithmic assumptions.",
    },
    {
      q: "How does multi-user workspace isolation work?",
      a: "Every document, resume version, analysis session, and agent conversation is cryptographically partitioned by workspace_id and owner_id. User A cannot view, retrieve, search, or cite documents belonging to User B under any circumstances.",
    },
    {
      q: "Can I save multiple versions of my resume?",
      a: "Yes! Open 'My Resumes & Versions' in Resume Intelligence to upload updated versions (v1, v2, v3). The system preserves historical records and computes skill deltas and requirement coverage improvements side-by-side.",
    },
    {
      q: "Does TalentVerity automatically reject candidates?",
      a: "Never. TalentVerity is an evidence-mapping decision support platform for human recruiters and hiring managers. It does not automate consequential hiring decisions, ensuring ethical and non-discriminatory hiring compliance.",
    },
  ];

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8">
      {/* HEADER BANNER */}
      <div className="bg-surface p-6 rounded-xl border border-border shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2.5 py-0.5 bg-selected text-secondary rounded-full text-xs font-bold uppercase tracking-wider">
              TalentVerity Documentation & User Guide
            </span>
          </div>
          <h1 className="text-xl font-bold text-text-primary">Get the most out of TalentVerity</h1>
          <p className="text-xs text-text-secondary mt-1">
            Learn how to turn your documents into evidence-grounded career and recruitment intelligence.
          </p>
        </div>

        {/* Search Input */}
        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-text-muted absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search guides, modules, or features..."
            className="w-full text-xs pl-9 pr-3 py-2 bg-surface-muted/50 border border-border rounded-lg text-text-primary outline-none focus:border-primary"
          />
        </div>
      </div>

      {/* INTERACTIVE ONBOARDING CHECKLIST */}
      {!onboardingProgress?.is_dismissed && (
        <div className="bg-surface p-6 rounded-xl border border-border shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-selected flex items-center justify-center text-primary font-bold">
                <Target className="w-4 h-4 text-secondary" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-text-primary">Getting Started Checklist</h3>
                <p className="text-xs text-text-secondary">
                  Complete these steps to unlock full evidence-grounded workspace capabilities ({completedCount}/{steps.length} completed)
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-secondary">{pctComplete}%</span>
              <button
                onClick={() => dismissOnboarding(true)}
                className="text-xs text-text-muted hover:text-text-primary px-2 py-1 rounded"
              >
                Dismiss
              </button>
            </div>
          </div>

          {/* Progress bar */}
          <div className="w-full bg-border h-2 rounded-full overflow-hidden">
            <div className="bg-primary h-full rounded-full transition-all duration-500" style={{ width: `${pctComplete}%` }}></div>
          </div>

          {/* Checklist items grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-2">
            {steps.map((st, idx) => (
              <div
                key={st.id}
                className={`p-3 rounded-lg border text-xs flex items-center gap-2.5 transition-colors ${
                  st.completed
                    ? "bg-emerald-50/40 border-emerald-200 text-emerald-900"
                    : "bg-surface-muted/40 border-border text-text-secondary"
                }`}
              >
                {st.completed ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                ) : (
                  <Circle className="w-4 h-4 text-text-muted shrink-0" />
                )}
                <span className={`truncate ${st.completed ? "font-semibold" : "font-normal"}`}>
                  {idx + 1}. {st.title}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* FEATURE-SPECIFIC GUIDES EXPLORER */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Module Picker (Left Column) */}
        <div className="bg-surface p-4 rounded-xl border border-border shadow-xs space-y-2">
          <div className="text-xs font-bold text-text-muted uppercase tracking-wider px-2 py-1">
            Application Modules ({filteredGuides.length})
          </div>

          <div className="space-y-1">
            {filteredGuides.map((mod) => {
              const Icon = mod.icon;
              const isSelected = selectedModuleGuide === mod.id;
              return (
                <button
                  key={mod.id}
                  onClick={() => setSelectedModuleGuide(mod.id)}
                  className={`w-full text-left p-3 rounded-lg text-xs flex items-center justify-between transition-all ${
                    isSelected
                      ? "bg-selected text-primary font-bold border border-secondary/20 shadow-2xs"
                      : "text-text-secondary hover:bg-surface-muted hover:text-text-primary"
                  }`}
                >
                  <div className="flex items-center gap-2.5 truncate">
                    <Icon className={`w-4 h-4 shrink-0 ${isSelected ? "text-primary" : "text-secondary"}`} />
                    <span className="truncate">{mod.title}</span>
                  </div>
                  <span className="text-[10px] text-text-muted uppercase tracking-wider shrink-0">{mod.badge}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Module Guide Detail (Right Column) */}
        <div className="lg:col-span-2 bg-surface p-6 rounded-xl border border-border shadow-xs space-y-6">
          <div className="flex items-center justify-between border-b border-border pb-4">
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-bold text-text-primary">{currentGuide.title} Guide</h2>
                <span className="px-2 py-0.5 bg-selected text-secondary rounded text-[10px] font-bold">
                  {currentGuide.badge}
                </span>
              </div>
              <p className="text-xs text-text-secondary mt-1">{currentGuide.summary}</p>
            </div>

            <button
              onClick={() => onNavigate(currentGuide.targetTab)}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-primary hover:bg-primary-hover text-white text-xs font-bold rounded-lg shadow-xs transition-colors shrink-0"
            >
              <span>Open Module</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Quick Specifications */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div className="p-3 bg-surface-muted/40 rounded-lg border border-border space-y-1">
              <span className="font-bold text-text-primary block">Who Should Use This</span>
              <p className="text-text-secondary">{currentGuide.whoUses}</p>
            </div>

            <div className="p-3 bg-surface-muted/40 rounded-lg border border-border space-y-1">
              <span className="font-bold text-text-primary block">Required Inputs</span>
              <p className="text-text-secondary">{currentGuide.requiredInputs}</p>
            </div>
          </div>

          {/* Step-by-Step Instructions */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-text-primary uppercase tracking-wider">Step-by-Step Instructions</h4>
            <div className="space-y-2">
              {currentGuide.instructions.map((stepText, sIdx) => (
                <div key={sIdx} className="flex items-start gap-2.5 text-xs text-text-secondary">
                  <span className="w-5 h-5 rounded-full bg-selected text-primary font-bold flex items-center justify-center shrink-0 text-[11px]">
                    {sIdx + 1}
                  </span>
                  <span className="mt-0.5">{stepText}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Expected Outputs & Limitations */}
          <div className="space-y-3 pt-3 border-t border-border">
            <div className="space-y-1 text-xs">
              <span className="font-bold text-text-primary block">Expected Output</span>
              <p className="text-text-secondary">{currentGuide.expectedOutputs}</p>
            </div>

            <div className="p-3 bg-surface-muted/60 rounded-lg border border-border text-xs text-text-secondary flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-warning shrink-0 mt-0.5" />
              <div>
                <strong>Operational Limitations</strong>: {currentGuide.limitations}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* WHY TALENTVERITY IS DIFFERENT SECTION */}
      <div className="bg-surface p-6 rounded-xl border border-border shadow-xs space-y-6">
        <div>
          <h2 className="text-base font-bold text-text-primary">Why use TalentVerity instead of ordinary AI tools?</h2>
          <p className="text-xs text-text-secondary">
            Comparing evidence-grounded domain retrieval against generic language models and traditional keyword matchers.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
          {/* Column 1: Generic LLM Chat */}
          <div className="p-4 bg-surface-muted/30 rounded-lg border border-border space-y-3">
            <div className="font-bold text-text-primary flex items-center justify-between">
              <span>Generic AI Chat</span>
              <span className="text-[10px] text-text-muted">ChatGPT, Claude Web</span>
            </div>
            <ul className="space-y-2 text-text-secondary">
              <li className="flex items-start gap-2">
                <X className="w-3.5 h-3.5 text-error shrink-0 mt-0.5" />
                <span>Prone to fabricating candidate employment dates and achievements.</span>
              </li>
              <li className="flex items-start gap-2">
                <X className="w-3.5 h-3.5 text-error shrink-0 mt-0.5" />
                <span>No persistent multi-tenant workspace isolation.</span>
              </li>
              <li className="flex items-start gap-2">
                <X className="w-3.5 h-3.5 text-error shrink-0 mt-0.5" />
                <span>No verifiable substring citations or reproducible ATS scoring formulas.</span>
              </li>
            </ul>
          </div>

          {/* Column 2: Traditional ATS Scanners */}
          <div className="p-4 bg-surface-muted/30 rounded-lg border border-border space-y-3">
            <div className="font-bold text-text-primary flex items-center justify-between">
              <span>Traditional Keyword ATS</span>
              <span className="text-[10px] text-text-muted">Legacy Scanners</span>
            </div>
            <ul className="space-y-2 text-text-secondary">
              <li className="flex items-start gap-2">
                <X className="w-3.5 h-3.5 text-error shrink-0 mt-0.5" />
                <span>Blind keyword matching vulnerable to white-text font stuffing.</span>
              </li>
              <li className="flex items-start gap-2">
                <X className="w-3.5 h-3.5 text-error shrink-0 mt-0.5" />
                <span>Fails on technical synonyms (e.g. Postgres vs PostgreSQL).</span>
              </li>
              <li className="flex items-start gap-2">
                <X className="w-3.5 h-3.5 text-error shrink-0 mt-0.5" />
                <span>Zero contextual understanding of candidate project achievements.</span>
              </li>
            </ul>
          </div>

          {/* Column 3: TalentVerity AI */}
          <div className="p-4 bg-selected rounded-lg border border-secondary/30 space-y-3">
            <div className="font-bold text-primary flex items-center justify-between">
              <span>TalentVerity AI</span>
              <span className="text-[10px] text-secondary font-bold">Evidence Grounded</span>
            </div>
            <ul className="space-y-2 text-text-primary">
              <li className="flex items-start gap-2">
                <Check className="w-3.5 h-3.5 text-success shrink-0 mt-0.5" />
                <span><strong>Deterministic Grounding</strong>: Verifies source offsets verbatim against uploaded documents.</span>
              </li>
              <li className="flex items-start gap-2">
                <Check className="w-3.5 h-3.5 text-success shrink-0 mt-0.5" />
                <span><strong>Multi-Tenant Isolation</strong>: User documents never leak across workspace boundaries.</span>
              </li>
              <li className="flex items-start gap-2">
                <Check className="w-3.5 h-3.5 text-success shrink-0 mt-0.5" />
                <span><strong>Resume Version Control</strong>: Compare drafts and audit requirement gaps without inventing claims.</span>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* THE COMPLETE CAREER IMPROVEMENT WORKFLOW */}
      <div className="bg-surface p-6 rounded-xl border border-border shadow-xs space-y-4">
        <div>
          <h2 className="text-base font-bold text-text-primary">The Complete Career Improvement Workflow</h2>
          <p className="text-xs text-text-secondary">
            Recommended sequence for maximizing self-assessment and job application readiness.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 text-xs pt-2">
          <div className="p-3 bg-surface-muted/40 rounded-lg border border-border space-y-1">
            <span className="font-bold text-text-primary block">1. Upload & Baseline</span>
            <p className="text-text-secondary text-[11px]">Upload your current resume in Resume Intelligence.</p>
          </div>
          <div className="p-3 bg-surface-muted/40 rounded-lg border border-border space-y-1">
            <span className="font-bold text-text-primary block">2. Target Role Audit</span>
            <p className="text-text-secondary text-[11px]">Paste the job specification and execute batch screening.</p>
          </div>
          <div className="p-3 bg-surface-muted/40 rounded-lg border border-border space-y-1">
            <span className="font-bold text-text-primary block">3. Inspect Gap Matrix</span>
            <p className="text-text-secondary text-[11px]">Review documented vs missing qualifications.</p>
          </div>
          <div className="p-3 bg-surface-muted/40 rounded-lg border border-border space-y-1">
            <span className="font-bold text-text-primary block">4. Ask AI & Deep Dive</span>
            <p className="text-text-secondary text-[11px]">Use Agent Workspace to probe evidence and clarify claims.</p>
          </div>
          <div className="p-3 bg-surface-muted/40 rounded-lg border border-border space-y-1">
            <span className="font-bold text-text-primary block">5. Research Market</span>
            <p className="text-text-secondary text-[11px]">Check Market Analytics to see demand for your skills.</p>
          </div>
          <div className="p-3 bg-surface-muted/40 rounded-lg border border-border space-y-1">
            <span className="font-bold text-text-primary block">6. Improve & Version</span>
            <p className="text-text-secondary text-[11px]">Upload updated version v2 with verified metrics.</p>
          </div>
          <div className="p-3 bg-surface-muted/40 rounded-lg border border-border space-y-1">
            <span className="font-bold text-text-primary block">7. Technical Prep</span>
            <p className="text-text-secondary text-[11px]">Generate project-grounded questions in Interview Studio.</p>
          </div>
          <div className="p-3 bg-surface-muted/40 rounded-lg border border-border space-y-1">
            <span className="font-bold text-text-primary block">8. Export Report</span>
            <p className="text-text-secondary text-[11px]">Generate an exportable compliance and audit report.</p>
          </div>
        </div>
      </div>

      {/* FREQUENTLY ASKED QUESTIONS & TROUBLESHOOTING */}
      <div className="bg-surface p-6 rounded-xl border border-border shadow-xs space-y-4">
        <h2 className="text-base font-bold text-text-primary">Frequently Asked Questions & Troubleshooting</h2>
        <div className="divide-y divide-border border border-border rounded-lg overflow-hidden text-xs">
          {faqs.map((faq, fIdx) => (
            <div key={fIdx} className="p-4 space-y-2">
              <button
                onClick={() => setExpandedFaq(expandedFaq === fIdx ? null : fIdx)}
                className="w-full text-left font-bold text-text-primary flex items-center justify-between"
              >
                <span>{faq.q}</span>
                {expandedFaq === fIdx ? <ChevronUp className="w-4 h-4 text-text-muted" /> : <ChevronDown className="w-4 h-4 text-text-muted" />}
              </button>
              {expandedFaq === fIdx && (
                <p className="text-text-secondary text-[11px] leading-relaxed pt-1">{faq.a}</p>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

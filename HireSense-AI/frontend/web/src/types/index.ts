export type NavigationTab =
  | "landing"
  | "overview"
  | "resumes"
  | "agent"
  | "knowledge"
  | "career"
  | "recruitment"
  | "interview"
  | "analytics"
  | "evaluation"
  | "reports"
  | "guide"
  | "settings";

export interface DocumentRecord {
  id: string;
  filename: string;
  fileType: "pdf" | "docx" | "txt" | "md" | "json";
  fileSizeKb: number;
  uploadDate: string;
  charCount: number;
  contentHash: string;
  isScanned: boolean;
  status: "indexed" | "processing" | "failed";
}

export interface RequirementEvidenceItem {
  requirement: string;
  importance: "required" | "preferred" | "optional";
  status: "explicitly_documented" | "related_evidence" | "partially_documented" | "not_found";
  excerpt: string;
  section: string;
  confidence: number;
  notes: string;
}

export interface CandidateAnalysisData {
  rank: number;
  candidateName: string;
  email: string | null;
  phone: string | null;
  filename: string;
  skillCoveragePct: number;
  atsScore: number;
  semanticScore: number;
  matchedSkills: string[];
  missingSkills: string[];
  requirementEvidence: RequirementEvidenceItem[];
  explanation: string[];
  interviewQuestions: Array<{
    category: string;
    question: string;
    expectedConcepts: string;
    source: string;
  }>;
  recruiterReport?: string;
}

export interface AgentChatMessage {
  id: string;
  role: "user" | "assistant" | "system";
  content: string;
  timestamp: string;
  stages?: string[];
  citations?: Array<{
    id: string;
    filename: string;
    section: string;
    page: number;
    excerpt: string;
    confidence: number;
  }>;
  subQueries?: string[];
  isVerified?: boolean;
}

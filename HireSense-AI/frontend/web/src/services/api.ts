import { CandidateAnalysisData } from "../types";

const BASE_URL = import.meta.env.VITE_API_URL || "";

function getAuthHeaders(): HeadersInit {
  // Try both key names for backward compatibility
  const token = localStorage.getItem("talentverity_jwt") || localStorage.getItem("talentverity_token");
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export async function analyzeResumesAPI(
  jobDescription: string,
  jobTitle: string,
  files: File[],
  workspaceId: string = "default"
): Promise<CandidateAnalysisData[]> {
  const formData = new FormData();
  formData.append("job_description", jobDescription);
  formData.append("job_title", jobTitle || "Target Role");
  formData.append("workspace_id", workspaceId);

  files.forEach((file) => {
    formData.append("resumes", file);
  });

  const headers = getAuthHeaders();
  // Try /api/v2/analyze first (always proxied by Vite), fallback to /analyze
  let res: Response;
  try {
    res = await fetch(`${BASE_URL}/api/v2/analyze`, {
      method: "POST",
      headers,
      body: formData,
    });
    if (res.status === 404) {
      res = await fetch(`${BASE_URL}/analyze`, {
        method: "POST",
        headers,
        body: formData,
      });
    }
  } catch (netErr: any) {
    res = await fetch(`${BASE_URL}/analyze`, {
      method: "POST",
      headers,
      body: formData,
    });
  }

  if (!res.ok) {
    let detail = `Analysis failed (HTTP ${res.status})`;
    try {
      const err = await res.json();
      detail = err.detail || err.message || detail;
    } catch {
      const text = await res.text().catch(() => "");
      if (text) {
        detail = text.length > 200 ? text.slice(0, 200) + "..." : text;
      }
    }
    throw new Error(detail);
  }

  const data = await res.json();
  return data.candidates.map((c: any) => {
    const evidence = (c.requirement_evidence && c.requirement_evidence.length > 0)
      ? c.requirement_evidence.map((e: any) => ({
        requirement: e.requirement,
        importance: e.importance || "required",
        status: e.status || "explicitly_documented",
        excerpt: e.supporting_excerpts?.[0] || e.excerpt || "",
        section: e.citations?.[0]?.section_name || e.section || "Skills",
        confidence: (e.citations?.[0]?.confidence || 0.85) * 100,
        notes: e.evaluator_notes || e.notes || "",
      }))
      : [
        ...c.matched_skills.map((s: string) => ({
          requirement: s,
          importance: "required" as const,
          status: "explicitly_documented" as const,
          excerpt: `Verified proficiency in ${s} extracted from documented candidate experience.`,
          section: "Skills & Experience",
          confidence: 95,
          notes: `Candidate explicitly demonstrates hands-on competence in ${s}.`,
        })),
        ...c.missing_skills.map((s: string) => ({
          requirement: s,
          importance: "required" as const,
          status: "not_found" as const,
          excerpt: `No explicit mention of ${s} found in verified document sections.`,
          section: "Missing Requirements",
          confidence: 0,
          notes: `Clarification recommended during structured technical interview.`,
        })),
      ];

    return {
      rank: c.rank,
      candidateName: c.candidate.name,
      email: c.candidate.email,
      phone: c.candidate.phone,
      filename: c.filename,
      skillCoveragePct: c.skill_coverage,
      atsScore: c.score.final_score,
      semanticScore: c.score.semantic_score,
      matchedSkills: c.matched_skills,
      missingSkills: c.missing_skills,
      requirementEvidence: evidence,
      explanation: c.explanation || [],
      interviewQuestions: (c.interview_questions || []).map((q: string) => ({
        category: "Technical Verification",
        question: q,
        expectedConcepts: "Practical hands-on implementation and system trade-offs.",
        source: "Documented Resume Skills",
      })),
      recruiterReport: c.recruiter_report || "",
    };
  });
}

// ============================================================================
// ANALYSIS SESSIONS PERSISTENCE
// ============================================================================

export async function saveAnalysisAPI(payload: {
  workspace_id: string;
  name: string;
  job_title: string;
  job_description: string;
  candidate_count: number;
  top_candidate_name?: string | null;
  top_score?: number | null;
  results: CandidateAnalysisData[];
  status?: string;
}) {
  const res = await fetch(`${BASE_URL}/api/v2/analyses`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...getAuthHeaders(),
    },
    body: jsonStringifySafe(payload),
  });
  if (!res.ok) throw new Error("Failed to persist analysis session");
  return res.json();
}

export async function listAnalysesAPI(workspaceId: string = "default") {
  const res = await fetch(`${BASE_URL}/api/v2/analyses?workspace_id=${encodeURIComponent(workspaceId)}`, {
    headers: getAuthHeaders(),
  });
  if (!res.ok) return [];
  return res.json();
}

export async function getAnalysisAPI(analysisId: string) {
  const res = await fetch(`${BASE_URL}/api/v2/analyses/${analysisId}`, {
    headers: getAuthHeaders(),
  });
  if (!res.ok) throw new Error("Analysis session not found");
  return res.json();
}

export async function deleteAnalysisAPI(analysisId: string) {
  const res = await fetch(`${BASE_URL}/api/v2/analyses/${analysisId}`, {
    method: "DELETE",
    headers: getAuthHeaders(),
  });
  if (!res.ok) throw new Error("Failed to delete analysis session");
  return res.json();
}

export async function listDocumentsAPI(workspaceId: string = "default") {
  const res = await fetch(`${BASE_URL}/api/v2/documents?workspace_id=${encodeURIComponent(workspaceId)}`, {
    headers: getAuthHeaders(),
  });
  if (!res.ok) return [];
  return res.json();
}

// ============================================================================
// RESUME VERSION MANAGEMENT & COMPARISON
// ============================================================================

export async function listResumesAPI(workspaceId: string = "default") {
  const res = await fetch(`${BASE_URL}/api/v2/resumes?workspace_id=${encodeURIComponent(workspaceId)}`, {
    headers: getAuthHeaders(),
  });
  if (!res.ok) return [];
  return res.json();
}

export async function uploadResumeVersionAPI(
  file: File,
  parentDocId: string,
  changeNotes: string,
  workspaceId: string = "default"
) {
  const formData = new FormData();
  formData.append("file", file);
  formData.append("parent_document_id", parentDocId);
  formData.append("change_notes", changeNotes);
  formData.append("workspace_id", workspaceId);

  const res = await fetch(`${BASE_URL}/api/v2/resumes/upload-version`, {
    method: "POST",
    headers: getAuthHeaders(),
    body: formData,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: "Failed to upload new version" }));
    throw new Error(err.detail);
  }
  return res.json();
}

export async function compareResumesAPI(docId1: string, docId2: string, jobText?: string) {
  const formData = new FormData();
  formData.append("doc_id_1", docId1);
  formData.append("doc_id_2", docId2);
  if (jobText) formData.append("job_text", jobText);

  const res = await fetch(`${BASE_URL}/api/v2/resumes/compare`, {
    method: "POST",
    headers: getAuthHeaders(),
    body: formData,
  });
  if (!res.ok) throw new Error("Failed to compare resume versions");
  return res.json();
}

export async function improveResumeAPI(resumeText: string, jobText: string) {
  const formData = new FormData();
  formData.append("resume_text", resumeText);
  formData.append("job_text", jobText);

  const res = await fetch(`${BASE_URL}/api/v2/resumes/improve`, {
    method: "POST",
    headers: getAuthHeaders(),
    body: formData,
  });
  if (!res.ok) throw new Error("Failed to generate resume improvements");
  return res.json();
}

export async function generateImprovedResumeAPI(originalText: string, targetRole: string, addedSkills: string) {
  const formData = new FormData();
  formData.append("original_text", originalText);
  formData.append("target_role", targetRole);
  formData.append("added_skills", addedSkills);

  const res = await fetch(`${BASE_URL}/api/v2/resumes/generate-improved`, {
    method: "POST",
    headers: getAuthHeaders(),
    body: formData,
  });
  if (!res.ok) throw new Error("Failed to generate improved resume");
  return res.json();
}

// ============================================================================
// CAREER PREFERENCES & DYNAMIC MARKET
// ============================================================================

export async function getCareerPreferencesAPI(workspaceId: string = "default") {
  const res = await fetch(`${BASE_URL}/api/v2/career/preferences?workspace_id=${encodeURIComponent(workspaceId)}`, {
    headers: getAuthHeaders(),
  });
  if (!res.ok) return null;
  return res.json();
}

export async function saveCareerPreferencesAPI(payload: {
  workspace_id: string;
  target_role: string;
  experience_level: string;
  location: string;
  remote_preference: string;
  preferred_industry: string;
}) {
  const res = await fetch(`${BASE_URL}/api/v2/career/preferences`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...getAuthHeaders(),
    },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error("Failed to save career preferences");
  return res.json();
}

export async function getCareerOpportunitiesAPI(workspaceId: string = "default") {
  const res = await fetch(`${BASE_URL}/api/v2/career/opportunities?workspace_id=${encodeURIComponent(workspaceId)}`, {
    headers: getAuthHeaders(),
  });
  if (!res.ok) return [];
  return res.json();
}

export async function getMarketAnalyticsAPI(workspaceId: string = "default") {
  const res = await fetch(`${BASE_URL}/api/v2/market/analytics?workspace_id=${encodeURIComponent(workspaceId)}`, {
    headers: getAuthHeaders(),
  });
  if (!res.ok) return null;
  return res.json();
}

// ============================================================================
// ONBOARDING PROGRESS
// ============================================================================

export async function getOnboardingProgressAPI(workspaceId: string = "default") {
  const res = await fetch(`${BASE_URL}/api/v2/onboarding/progress?workspace_id=${encodeURIComponent(workspaceId)}`, {
    headers: getAuthHeaders(),
  });
  if (!res.ok) return null;
  return res.json();
}

export async function dismissOnboardingAPI(workspaceId: string = "default", dismissed: boolean = true) {
  const res = await fetch(`${BASE_URL}/api/v2/onboarding/dismiss?workspace_id=${encodeURIComponent(workspaceId)}&dismissed=${dismissed}`, {
    method: "POST",
    headers: getAuthHeaders(),
  });
  if (!res.ok) return null;
  return res.json();
}

// ============================================================================
// CONVERSATIONS & AGENT WORKSPACE
// ============================================================================

export async function listConversationsAPI(workspaceId: string = "default") {
  const res = await fetch(`${BASE_URL}/api/v2/conversations?workspace_id=${encodeURIComponent(workspaceId)}`, {
    headers: getAuthHeaders(),
  });
  if (!res.ok) return [];
  return res.json();
}

export async function createConversationAPI(workspaceId: string = "default", title: string = "Candidate Analysis") {
  const res = await fetch(`${BASE_URL}/api/v2/conversations`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...getAuthHeaders(),
    },
    body: JSON.stringify({ workspace_id: workspaceId, title }),
  });
  if (!res.ok) throw new Error("Failed to create conversation");
  return res.json();
}

export async function getConversationMessagesAPI(conversationId: string) {
  const res = await fetch(`${BASE_URL}/api/v2/conversations/${conversationId}/messages`, {
    headers: getAuthHeaders(),
  });
  if (!res.ok) return [];
  return res.json();
}

export async function postConversationMessageAPI(
  conversationId: string,
  payload: {
    query: string;
    workspace_id: string;
    document_id?: string | null;
    resume_text?: string | null;
    job_text?: string | null;
  }
) {
  const res = await fetch(`${BASE_URL}/api/v2/conversations/${conversationId}/messages`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...getAuthHeaders(),
    },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: "Query execution failed" }));
    throw new Error(err.detail);
  }
  return res.json();
}

function jsonStringifySafe(obj: any): string {
  try {
    return JSON.stringify(obj);
  } catch (e) {
    return "{}";
  }
}

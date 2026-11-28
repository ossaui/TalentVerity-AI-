import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import { CandidateAnalysisData } from "../types";
import { useAuth } from "./AuthContext";
import {
  saveAnalysisAPI,
  listAnalysesAPI,
  getAnalysisAPI,
  deleteAnalysisAPI,
  getOnboardingProgressAPI,
  dismissOnboardingAPI,
} from "../services/api";

export interface ActiveAnalysisState {
  id?: string;
  name: string;
  jobTitle: string;
  jobDescription: string;
  results: CandidateAnalysisData[];
  status: "draft" | "completed";
  updatedAt?: string;
}

export interface SavedAnalysisSummary {
  id: string;
  name: string;
  status: string;
  job_title: string;
  candidate_count: number;
  top_candidate_name: string | null;
  top_score: number | null;
  created_at: string;
  updated_at: string;
}

export interface OnboardingStep {
  id: string;
  title: string;
  completed: boolean;
}

export interface OnboardingProgressState {
  is_dismissed: boolean;
  completed_count: number;
  total_steps: number;
  pct_complete: number;
  steps: OnboardingStep[];
}

export type SaveStatus = "saved" | "saving" | "unsaved" | "error";

interface WorkspaceContextType {
  activeAnalysis: ActiveAnalysisState | null;
  setActiveAnalysis: (analysis: ActiveAnalysisState | null) => void;
  saveStatus: SaveStatus;
  savedAnalyses: SavedAnalysisSummary[];
  saveCurrentAnalysis: (name?: string) => Promise<string | undefined>;
  loadAnalysis: (id: string) => Promise<void>;
  deleteAnalysis: (id: string) => Promise<void>;
  startNewAnalysis: () => void;
  selectedResumeId: string | null;
  setSelectedResumeId: (id: string | null) => void;
  selectedJobDescription: string;
  setSelectedJobDescription: (jd: string) => void;
  activeConversationId: string | null;
  setActiveConversationId: (id: string | null) => void;
  onboardingProgress: OnboardingProgressState | null;
  refreshOnboarding: () => Promise<void>;
  dismissOnboarding: (dismissed?: boolean) => Promise<void>;
  isDemoMode: boolean;
  setDemoMode: (val: boolean) => void;
}

const WorkspaceContext = createContext<WorkspaceContextType | undefined>(undefined);

export const WorkspaceProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { activeWorkspace, isAuthenticated } = useAuth();
  const [activeAnalysis, setActiveAnalysisState] = useState<ActiveAnalysisState | null>(() => {
    try {
      const cached = sessionStorage.getItem("talentverity_active_analysis");
      return cached ? JSON.parse(cached) : null;
    } catch {
      return null;
    }
  });

  const [saveStatus, setSaveStatus] = useState<SaveStatus>("saved");
  const [savedAnalyses, setSavedAnalyses] = useState<SavedAnalysisSummary[]>([]);
  const [selectedResumeId, setSelectedResumeId] = useState<string | null>(null);
  const [selectedJobDescription, setSelectedJobDescription] = useState<string>("");
  const [activeConversationId, setActiveConversationId] = useState<string | null>(null);
  const [onboardingProgress, setOnboardingProgress] = useState<OnboardingProgressState | null>(null);
  const [isDemoMode, setDemoMode] = useState<boolean>(false);

  const workspaceId = activeWorkspace?.id || "default";

  // Cache in session storage to guarantee tab-switch persistence without flicker
  const setActiveAnalysis = useCallback((analysis: ActiveAnalysisState | null) => {
    setActiveAnalysisState(analysis);
    if (analysis) {
      sessionStorage.setItem("talentverity_active_analysis", JSON.stringify(analysis));
    } else {
      sessionStorage.removeItem("talentverity_active_analysis");
    }
  }, []);

  // Fetch saved analyses for active workspace
  const refreshSavedAnalyses = useCallback(async () => {
    if (!workspaceId) return;
    try {
      const list = await listAnalysesAPI(workspaceId);
      setSavedAnalyses(list);
    } catch (err) {
      console.warn("Could not load saved analyses:", err);
    }
  }, [workspaceId]);

  // Fetch onboarding progress
  const refreshOnboarding = useCallback(async () => {
    try {
      const prog = await getOnboardingProgressAPI(workspaceId);
      if (prog) setOnboardingProgress(prog);
    } catch (err) {
      console.warn("Could not load onboarding progress:", err);
    }
  }, [workspaceId]);

  // Load analyses and onboarding on workspace or auth change
  useEffect(() => {
    refreshSavedAnalyses();
    refreshOnboarding();

    // If no active analysis in memory, try restoring the latest saved analysis from backend
    if (!activeAnalysis && workspaceId) {
      listAnalysesAPI(workspaceId).then((list) => {
        if (list && list.length > 0) {
          getAnalysisAPI(list[0].id).then((full) => {
            if (full && full.results) {
              setActiveAnalysis({
                id: full.id,
                name: full.name,
                jobTitle: full.job_title,
                jobDescription: full.job_description,
                results: full.results,
                status: full.status,
                updatedAt: full.updated_at,
              });
            }
          }).catch(() => {});
        }
      }).catch(() => {});
    }
  }, [workspaceId, isAuthenticated]);

  const saveCurrentAnalysis = async (customName?: string): Promise<string | undefined> => {
    if (!activeAnalysis || !activeAnalysis.results || activeAnalysis.results.length === 0) {
      return undefined;
    }

    setSaveStatus("saving");
    try {
      const analysisName = customName || activeAnalysis.name || `Analysis: ${activeAnalysis.jobTitle}`;
      const res = await saveAnalysisAPI({
        workspace_id: workspaceId,
        name: analysisName,
        job_title: activeAnalysis.jobTitle,
        job_description: activeAnalysis.jobDescription,
        candidate_count: activeAnalysis.results.length,
        top_candidate_name: activeAnalysis.results[0]?.candidateName || null,
        top_score: activeAnalysis.results[0]?.atsScore || null,
        results: activeAnalysis.results,
        status: activeAnalysis.status || "completed",
      });

      const updated = {
        ...activeAnalysis,
        id: res.id,
        name: res.name,
        updatedAt: res.updated_at,
      };
      setActiveAnalysis(updated);
      setSaveStatus("saved");
      refreshSavedAnalyses();
      refreshOnboarding();
      return res.id;
    } catch (err) {
      console.error("Save analysis failed:", err);
      setSaveStatus("error");
      return undefined;
    }
  };

  const loadAnalysis = async (id: string) => {
    try {
      const full = await getAnalysisAPI(id);
      if (full && full.results) {
        setActiveAnalysis({
          id: full.id,
          name: full.name,
          jobTitle: full.job_title,
          jobDescription: full.job_description,
          results: full.results,
          status: full.status,
          updatedAt: full.updated_at,
        });
        setSaveStatus("saved");
      }
    } catch (err) {
      console.error("Failed to load analysis:", err);
    }
  };

  const deleteAnalysis = async (id: string) => {
    try {
      await deleteAnalysisAPI(id);
      if (activeAnalysis?.id === id) {
        setActiveAnalysis(null);
      }
      refreshSavedAnalyses();
    } catch (err) {
      console.error("Failed to delete analysis:", err);
    }
  };

  const startNewAnalysis = () => {
    setActiveAnalysis(null);
    setSaveStatus("saved");
  };

  const dismissOnboarding = async (dismissed: boolean = true) => {
    await dismissOnboardingAPI(workspaceId, dismissed);
    if (onboardingProgress) {
      setOnboardingProgress({ ...onboardingProgress, is_dismissed: dismissed });
    }
  };

  return (
    <WorkspaceContext.Provider
      value={{
        activeAnalysis,
        setActiveAnalysis,
        saveStatus,
        savedAnalyses,
        saveCurrentAnalysis,
        loadAnalysis,
        deleteAnalysis,
        startNewAnalysis,
        selectedResumeId,
        setSelectedResumeId,
        selectedJobDescription,
        setSelectedJobDescription,
        activeConversationId,
        setActiveConversationId,
        onboardingProgress,
        refreshOnboarding,
        dismissOnboarding,
        isDemoMode,
        setDemoMode,
      }}
    >
      {children}
    </WorkspaceContext.Provider>
  );
};

export const useWorkspace = () => {
  const context = useContext(WorkspaceContext);
  if (!context) {
    throw new Error("useWorkspace must be used within a WorkspaceProvider");
  }
  return context;
};

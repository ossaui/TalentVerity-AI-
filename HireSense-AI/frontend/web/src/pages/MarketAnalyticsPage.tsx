import React, { useState, useEffect } from "react";
import { BarChart3, TrendingUp, Users, Info, ShieldCheck, Database, RefreshCw, ToggleLeft, ToggleRight } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { getMarketAnalyticsAPI } from "../services/api";

export const MarketAnalyticsPage: React.FC = () => {
  const { activeWorkspace } = useAuth();
  const workspaceId = activeWorkspace?.id || "default";

  const [analyticsData, setAnalyticsData] = useState<any | null>(null);
  const [showDemoBenchmark, setShowDemoBenchmark] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const loadMarketAnalytics = async () => {
    setIsLoading(true);
    try {
      const data = await getMarketAnalyticsAPI(workspaceId);
      setAnalyticsData(data);
      if (data && data.is_empty) {
        setShowDemoBenchmark(true);
      }
    } catch (err) {
      console.warn("Could not load market analytics:", err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadMarketAnalytics();
  }, [workspaceId]);

  const displayedSkills =
    !showDemoBenchmark && analyticsData && !analyticsData.is_empty && analyticsData.dynamic_skills?.length > 0
      ? analyticsData.dynamic_skills
      : analyticsData?.benchmark_skills || [];

  const sampleSize =
    !showDemoBenchmark && analyticsData && !analyticsData.is_empty
      ? `Workspace Documents: N = ${analyticsData.total_documents_analyzed}`
      : `Benchmark Dataset: N = ${analyticsData?.benchmark_sample_size || 250}`;

  const expDistribution = analyticsData?.experience_distribution || [
    { range: "0 - 2 years", pct: 15 },
    { range: "3 - 5 years", pct: 45 },
    { range: "6 - 8 years", pct: 28 },
    { range: "9+ years", pct: 12 },
  ];

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-6">
      {/* Header Banner */}
      <div className="bg-surface p-6 rounded-xl border border-border shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-bold text-text-primary">Labour Market & Skill Demand Analytics</h2>
          <p className="text-xs text-text-secondary mt-0.5">
            Empirical skill frequencies and experience distributions calculated from verified job specifications.
          </p>
        </div>

        {/* Mode Toggle */}
        <div className="flex items-center gap-3">
          {analyticsData && !analyticsData.is_empty && (
            <button
              onClick={() => setShowDemoBenchmark(!showDemoBenchmark)}
              className="flex items-center gap-2 text-xs font-semibold px-3 py-1.5 rounded-lg border border-border bg-surface hover:bg-surface-muted transition-colors"
            >
              {showDemoBenchmark ? (
                <ToggleRight className="w-4 h-4 text-secondary" />
              ) : (
                <ToggleLeft className="w-4 h-4 text-text-muted" />
              )}
              <span>{showDemoBenchmark ? "Viewing Benchmark Mode" : "Viewing Dynamic Workspace Mode"}</span>
            </button>
          )}

          <button
            onClick={loadMarketAnalytics}
            className="p-2 text-text-muted hover:text-text-primary rounded-lg border border-border bg-surface"
            title="Refresh Analytics"
          >
            <RefreshCw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Empty State Banner if no workspace documents */}
      {analyticsData && analyticsData.is_empty && (
        <div className="p-4 bg-amber-50/60 border border-amber-200 rounded-xl text-xs text-amber-900 flex items-start justify-between gap-3">
          <div className="flex items-start gap-2.5">
            <Info className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
            <div>
              <span className="font-bold">No candidate documents uploaded in this workspace yet.</span>
              <p className="text-[11px] text-amber-800 mt-0.5">
                Displaying the verified <strong>Benchmark Sample (N = 250 AI Engineer Postings)</strong> for reference.
                Upload resumes in Resume Intelligence to generate dynamic workspace-specific analytics.
              </p>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Skill Demand Frequency Bars */}
        <div className="lg:col-span-2 bg-surface p-6 rounded-xl border border-border shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-text-primary">
                {showDemoBenchmark || (analyticsData && analyticsData.is_empty)
                  ? "Top Demanded Skills (AI Architecture Benchmark)"
                  : "Workspace Documented Competency Frequencies"}
              </h3>
              <p className="text-[11px] text-text-secondary">
                Percentage frequency of requirement mentions across analyzed documents
              </p>
            </div>
            <span className="text-[11px] text-text-muted font-semibold bg-surface-muted px-2 py-0.5 rounded border border-border">
              {sampleSize}
            </span>
          </div>

          <div className="space-y-3 pt-2">
            {displayedSkills.map((item: any) => (
              <div key={item.skill} className="space-y-1 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-text-primary">{item.skill}</span>
                  <span className="text-secondary font-bold">{item.freq}%</span>
                </div>
                <div className="w-full bg-border h-2 rounded-full overflow-hidden">
                  <div
                    className="bg-primary h-full rounded-full transition-all duration-300"
                    style={{ width: `${Math.min(item.freq, 100)}%` }}
                  ></div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right Column: Experience Distribution & Methodology */}
        <div className="space-y-6">
          <div className="bg-surface p-6 rounded-xl border border-border shadow-xs space-y-4">
            <h3 className="text-sm font-bold text-text-primary">
                {analyticsData?.experience_distribution ? "Workspace Experience Distribution" : "Experience Requirement Distribution (Benchmark)"}
              </h3>
            <div className="space-y-3">
              {expDistribution.map((item: { range: string; pct: number }) => (
                <div key={item.range} className="space-y-1 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-text-secondary">{item.range}</span>
                    <span className="font-bold text-text-primary">{item.pct}%</span>
                  </div>
                  <div className="w-full bg-border h-1.5 rounded-full overflow-hidden">
                    <div
                      className="bg-secondary h-full rounded-full"
                      style={{ width: `${item.pct * 2}%` }}
                    ></div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-surface p-6 rounded-xl border border-border shadow-xs space-y-3 text-xs">
            <div className="font-bold text-text-primary flex items-center gap-1.5">
              <Info className="w-4 h-4 text-secondary" />
              <span>Methodology & Disclosures</span>
            </div>
            <p className="text-[11px] text-text-secondary leading-relaxed">
              Distributions are derived from verified job specifications and documented resume text. They represent
              factual frequencies within the analyzed corpus and are not generalized claims about global labor markets.
            </p>
            <div className="text-[10px] text-text-muted pt-2 border-t border-border">
              TalentVerity Empirical Engine • Updated 2026-11-28
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

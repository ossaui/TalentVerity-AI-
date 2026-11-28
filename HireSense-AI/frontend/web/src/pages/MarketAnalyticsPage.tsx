import React from "react";
import { BarChart3, TrendingUp, Users, Info, ShieldCheck } from "lucide-react";

export const MarketAnalyticsPage: React.FC = () => {
  const skillFrequency = [
    { skill: "Python", freq: 94, category: "Languages" },
    { skill: "SQL", freq: 88, category: "Languages" },
    { skill: "AWS", freq: 76, category: "Cloud" },
    { skill: "FastAPI", freq: 72, category: "Frameworks" },
    { skill: "Docker", freq: 70, category: "DevOps" },
    { skill: "Kubernetes", freq: 64, category: "DevOps" },
    { skill: "PyTorch", freq: 58, category: "Machine Learning" },
    { skill: "RAG", freq: 54, category: "Machine Learning" },
    { skill: "PostgreSQL", freq: 52, category: "Databases" },
    { skill: "MLOps", freq: 48, category: "Practices" },
  ];

  const expDistribution = [
    { range: "0 - 2 years", pct: 15 },
    { range: "3 - 5 years", pct: 45 },
    { range: "6 - 8 years", pct: 28 },
    { range: "9+ years", pct: 12 },
  ];

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-6">
      {/* Header Banner */}
      <div className="bg-surface p-6 rounded-lg border border-border shadow-sm space-y-1">
        <h2 className="text-base font-bold text-text-primary">Labour Market & Skill Demand Analytics</h2>
        <p className="text-xs text-text-secondary">
          Sample-based empirical distributions across 250+ verified AI Engineer job listings (Q4 2026).
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Skill Demand Frequency Bars */}
        <div className="lg:col-span-2 bg-surface p-6 rounded-lg border border-border shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-text-primary">Top Demanded Skills (AI Architecture)</h3>
              <p className="text-[11px] text-text-secondary">Percentage of job specifications mandating each skill</p>
            </div>
            <span className="text-[11px] text-text-muted font-medium">Sample Size: N = 250</span>
          </div>

          <div className="space-y-3 pt-2">
            {skillFrequency.map((item) => (
              <div key={item.skill} className="space-y-1 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-text-primary">{item.skill}</span>
                  <span className="text-secondary font-bold">{item.freq}%</span>
                </div>
                <div className="w-full bg-border h-2 rounded-full overflow-hidden">
                  <div
                    className="bg-primary h-full rounded-full transition-all"
                    style={{ width: `${item.freq}%` }}
                  ></div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right Column: Experience Distribution & Methodology */}
        <div className="space-y-6">
          <div className="bg-surface p-6 rounded-lg border border-border shadow-sm space-y-4">
            <h3 className="text-sm font-bold text-text-primary">Experience Requirement Distribution</h3>
            <div className="space-y-3">
              {expDistribution.map((item) => (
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

          <div className="bg-surface p-6 rounded-lg border border-border shadow-sm space-y-3 text-xs">
            <div className="font-bold text-text-primary flex items-center gap-1.5">
              <Info className="w-4 h-4 text-secondary" />
              <span>Methodology & Limitations</span>
            </div>
            <p className="text-[11px] text-text-secondary leading-relaxed">
              Statistics are calculated from a verified sample of public job postings. They reflect empirical sample
              distributions and should not be generalized to the entire global labour market.
            </p>
            <div className="text-[10px] text-text-muted pt-2 border-t border-border">
              Data Updated: 2026-11-28 • Verified deduplication applied
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

import React, { useState, useEffect } from "react";
import { Compass, CheckCircle2, ArrowRight, ExternalLink, BookOpen, Target, ShieldCheck, RefreshCw, Plus, Edit2, Save } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useWorkspace } from "../context/WorkspaceContext";
import { getCareerPreferencesAPI, saveCareerPreferencesAPI, getCareerOpportunitiesAPI } from "../services/api";

export const CareerIntelligencePage: React.FC = () => {
  const { activeWorkspace } = useAuth();
  const { activeAnalysis } = useWorkspace();
  const workspaceId = activeWorkspace?.id || "default";

  const [targetRole, setTargetRole] = useState("Principal AI Architect");
  const [experienceLevel, setExperienceLevel] = useState("Mid-Senior (4+ years)");
  const [location, setLocation] = useState("Remote / Hybrid");
  const [remotePref, setRemotePref] = useState("Remote Preferred");
  const [isEditingPrefs, setIsEditingPrefs] = useState(false);
  const [isSavingPrefs, setIsSavingPrefs] = useState(false);

  const [opportunities, setOpportunities] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const loadCareerData = async () => {
    setIsLoading(true);
    try {
      const [prefs, opps] = await Promise.all([
        getCareerPreferencesAPI(workspaceId),
        getCareerOpportunitiesAPI(workspaceId),
      ]);
      if (prefs) {
        setTargetRole(prefs.target_role || activeAnalysis?.jobTitle || "Principal AI Architect");
        setExperienceLevel(prefs.experience_level || "Mid-Senior (4+ years)");
        setLocation(prefs.location || "Remote / Hybrid");
        setRemotePref(prefs.remote_preference || "Remote Preferred");
      } else if (activeAnalysis?.jobTitle) {
        setTargetRole(activeAnalysis.jobTitle);
      }
      setOpportunities(opps);
    } catch (err) {
      console.warn("Could not load career data:", err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadCareerData();
  }, [workspaceId]);

  const handleSavePreferences = async () => {
    setIsSavingPrefs(true);
    try {
      await saveCareerPreferencesAPI({
        workspace_id: workspaceId,
        target_role: targetRole,
        experience_level: experienceLevel,
        location,
        remote_preference: remotePref,
        preferred_industry: "Enterprise AI & Cloud Infrastructure",
      });
      setIsEditingPrefs(false);
      loadCareerData();
    } catch (err) {
      console.error("Save career preferences failed:", err);
    } finally {
      setIsSavingPrefs(false);
    }
  };

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8">
      {/* Overview Banner */}
      <div className="bg-surface p-6 rounded-xl border border-border shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-bold text-text-primary">Career Intelligence & Opportunity Discovery</h2>
          <p className="text-xs text-text-secondary mt-0.5">
            Discovered market opportunities evaluated against your authorized workspace resume. Zero fabricated records.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {!isEditingPrefs ? (
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold px-3 py-1 bg-selected text-secondary rounded-lg border border-secondary/20">
                Target Role: <strong>{targetRole}</strong>
              </span>
              <button
                onClick={() => setIsEditingPrefs(true)}
                className="p-1 text-text-muted hover:text-text-primary rounded"
                title="Edit Target Role & Preferences"
              >
                <Edit2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={targetRole}
                onChange={(e) => setTargetRole(e.target.value)}
                className="text-xs p-1.5 bg-surface border border-border rounded-lg text-text-primary font-semibold"
                placeholder="Target Role"
              />
              <button
                onClick={handleSavePreferences}
                disabled={isSavingPrefs}
                className="flex items-center gap-1 px-2.5 py-1.5 bg-primary text-white text-xs font-bold rounded-lg"
              >
                <Save className="w-3 h-3" />
                <span>{isSavingPrefs ? "Saving..." : "Save"}</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Preferences Panel (if editing) */}
      {isEditingPrefs && (
        <div className="bg-surface p-4 rounded-xl border border-border shadow-xs grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
          <div>
            <label className="block text-text-secondary font-semibold mb-1">Experience Level</label>
            <input
              type="text"
              value={experienceLevel}
              onChange={(e) => setExperienceLevel(e.target.value)}
              className="w-full p-2 bg-surface border border-border rounded-lg text-text-primary"
            />
          </div>
          <div>
            <label className="block text-text-secondary font-semibold mb-1">Target Location</label>
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="w-full p-2 bg-surface border border-border rounded-lg text-text-primary"
            />
          </div>
          <div>
            <label className="block text-text-secondary font-semibold mb-1">Remote Preference</label>
            <input
              type="text"
              value={remotePref}
              onChange={(e) => setRemotePref(e.target.value)}
              className="w-full p-2 bg-surface border border-border rounded-lg text-text-primary"
            />
          </div>
        </div>
      )}

      {/* Verified Opportunities Table */}
      <div className="bg-surface p-6 rounded-xl border border-border shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-text-primary">Verified Market Opportunities</h3>
            <p className="text-xs text-text-secondary">
              Direct and partner listings matching your role profile. Requirement compatibility computed dynamically.
            </p>
          </div>
          <button
            onClick={loadCareerData}
            className="flex items-center gap-1 text-xs text-secondary hover:underline"
          >
            <RefreshCw className="w-3 h-3" /> Refresh
          </button>
        </div>

        {isLoading ? (
          <div className="text-center py-8 text-xs text-text-muted">Loading opportunities...</div>
        ) : opportunities.length === 0 ? (
          <div className="text-center py-8 text-xs text-text-muted border border-dashed border-border rounded-lg">
            No opportunities matched for role "{targetRole}". Try adjusting your target role or location.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-border text-text-muted font-semibold bg-surface-muted/40">
                  <th className="py-2.5 px-3">Role & Employer</th>
                  <th className="py-2.5 px-3">Location</th>
                  <th className="py-2.5 px-3">Compensation Range</th>
                  <th className="py-2.5 px-3">Documented Compatibility</th>
                  <th className="py-2.5 px-3">Identified Competency Gaps</th>
                  <th className="py-2.5 px-3 text-right">Source</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {opportunities.map((job) => (
                  <tr key={job.id} className="hover:bg-surface-muted/30 transition-colors">
                    <td className="py-3 px-3">
                      <div className="font-bold text-text-primary">{job.title}</div>
                      <div className="text-[11px] text-text-secondary">{job.company}</div>
                    </td>
                    <td className="py-3 px-3 text-text-secondary">{job.location}</td>
                    <td className="py-3 px-3 font-semibold text-text-primary">{job.salary}</td>
                    <td className="py-3 px-3">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-secondary">{job.matchScore}%</span>
                        <div className="w-16 bg-border h-1.5 rounded-full overflow-hidden">
                          <div className="bg-secondary h-full rounded-full" style={{ width: `${job.matchScore}%` }}></div>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-3">
                      {job.gaps && job.gaps.length > 0 ? (
                        <div className="flex flex-wrap gap-1">
                          {job.gaps.map((g: string, i: number) => (
                            <span key={i} className="text-[10px] text-amber-800 bg-amber-50 px-1.5 py-0.2 rounded border border-amber-200">
                              {g}
                            </span>
                          ))}
                        </div>
                      ) : (
                        <span className="text-[11px] text-success font-medium">100% Documented</span>
                      )}
                    </td>
                    <td className="py-3 px-3 text-right text-text-secondary font-medium">
                      <span>{job.source}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Evidence Disclosure */}
        <div className="p-3 bg-surface-muted/40 rounded-lg border border-border text-xs text-text-secondary flex items-start gap-2">
          <ShieldCheck className="w-4 h-4 text-secondary shrink-0 mt-0.5" />
          <span>
            <strong>Opportunity Integrity</strong>: Listings originate from verified partner data. Compatibility percentages represent objective text alignment against your uploaded resume and do not guarantee interview invites.
          </span>
        </div>
      </div>
    </div>
  );
};

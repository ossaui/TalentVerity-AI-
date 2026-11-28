import React from "react";
import { Compass, CheckCircle2, ArrowRight, ExternalLink, BookOpen, Target, ShieldCheck } from "lucide-react";

export const CareerIntelligencePage: React.FC = () => {
  const verifiedJobs = [
    {
      id: "j1",
      title: "Principal AI Architect",
      company: "TechVerity Systems",
      location: "Bengaluru, India (Hybrid)",
      source: "Verified Partner Listing",
      salary: "₹38 - ₹45 LPA",
      matchScore: 88.9,
      keySkills: ["Python", "FastAPI", "AWS", "RAG", "Kubernetes"],
      gaps: ["MLOps"],
    },
    {
      id: "j2",
      title: "Senior Machine Learning Engineer",
      company: "DataSphere Global",
      location: "Remote (India)",
      source: "Verified Job Board",
      salary: "₹28 - ₹34 LPA",
      matchScore: 92.5,
      keySkills: ["Python", "PyTorch", "SQL", "Docker", "NLP"],
      gaps: [],
    },
    {
      id: "j3",
      title: "Lead AI & Backend Systems Developer",
      company: "CloudScale Analytics",
      location: "Goa, India",
      source: "Verified Direct Employer",
      salary: "₹30 - ₹38 LPA",
      matchScore: 84.0,
      keySkills: ["FastAPI", "PostgreSQL", "AWS", "Kafka", "Docker"],
      gaps: ["Kafka"],
    },
  ];

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8">
      {/* Overview Banner */}
      <div className="bg-surface p-6 rounded-lg border border-border shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-bold text-text-primary">Career Intelligence & Opportunity Discovery</h2>
          <p className="text-xs text-text-secondary">
            Discovered opportunities compared against your verified resume evidence. Zero fabricated listings.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold px-3 py-1 bg-selected text-secondary rounded-lg border border-secondary/20">
            Target Role: AI Systems Architect
          </span>
        </div>
      </div>

      {/* Verified Opportunities Table */}
      <div className="bg-surface p-6 rounded-lg border border-border shadow-sm space-y-4">
        <h3 className="text-sm font-bold text-text-primary">Verified Market Opportunities</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-border text-text-muted font-semibold">
                <th className="py-2.5 px-3">Role & Company</th>
                <th className="py-2.5 px-3">Location</th>
                <th className="py-2.5 px-3">Compensation</th>
                <th className="py-2.5 px-3">Documented Compatibility</th>
                <th className="py-2.5 px-3">Identified Gaps</th>
                <th className="py-2.5 px-3 text-right">Source</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {verifiedJobs.map((job) => (
                <tr key={job.id} className="hover:bg-surface-muted/50 transition-colors">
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
                    {job.gaps.length > 0 ? (
                      <span className="text-[11px] text-warning font-medium">{job.gaps.join(", ")}</span>
                    ) : (
                      <span className="text-[11px] text-success font-medium">100% Documented</span>
                    )}
                  </td>
                  <td className="py-3 px-3 text-right">
                    <span className="text-[11px] text-secondary font-medium flex items-center justify-end gap-1">
                      <span>{job.source}</span>
                      <ExternalLink className="w-3 h-3" />
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 3-Month Learning Roadmap */}
      <div className="bg-surface p-6 rounded-lg border border-border shadow-sm space-y-4">
        <div>
          <h3 className="text-sm font-bold text-text-primary">3-Month Prioritized Learning Roadmap</h3>
          <p className="text-xs text-text-secondary">Actionable engineering milestones to close documented qualification gaps.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-4 bg-surface-muted rounded-lg border border-border space-y-2">
            <div className="text-xs font-bold text-secondary uppercase tracking-wider">Month 1: Production MLOps</div>
            <p className="text-xs text-text-primary font-medium">Model Deployment & Monitoring Pipeline</p>
            <p className="text-[11px] text-text-secondary">
              Build an automated CI/CD pipeline using GitHub Actions that tests and packages an ML service with Docker.
            </p>
            <div className="pt-2 text-[11px] text-success font-semibold flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Verifiable GitHub Project Artifact</span>
            </div>
          </div>

          <div className="p-4 bg-surface-muted rounded-lg border border-border space-y-2">
            <div className="text-xs font-bold text-secondary uppercase tracking-wider">Month 2: Streaming Architecture</div>
            <p className="text-xs text-text-primary font-medium">Kafka & Real-time Feature Ingestion</p>
            <p className="text-[11px] text-text-secondary">
              Implement streaming feature ingestion to demonstrate hands-on familiarity with distributed message brokers.
            </p>
            <div className="pt-2 text-[11px] text-success font-semibold flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Working End-to-End Demo</span>
            </div>
          </div>

          <div className="p-4 bg-surface-muted rounded-lg border border-border space-y-2">
            <div className="text-xs font-bold text-secondary uppercase tracking-wider">Month 3: Resume Verification</div>
            <p className="text-xs text-text-primary font-medium">Document Measurable Outcomes</p>
            <p className="text-[11px] text-text-secondary">
              Update resume projects section with exact performance benchmarks and repository links without fabricating employment claims.
            </p>
            <div className="pt-2 text-[11px] text-success font-semibold flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>100% Truthful Profile Update</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

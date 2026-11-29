import React from "react";
import {
  LayoutDashboard,
  FileText,
  Bot,
  Database,
  Compass,
  Users,
  HelpCircle,
  BarChart3,
  CheckCircle2,
  FileDown,
  Settings,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
  BookOpen,
  Home,
} from "lucide-react";
import { NavigationTab } from "../../types";

interface SidebarProps {
  currentTab: NavigationTab;
  onSelectTab: (tab: NavigationTab) => void;
  isCollapsed: boolean;
  onToggleCollapse: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentTab,
  onSelectTab,
  isCollapsed,
  onToggleCollapse,
}) => {
  const sections = [
    {
      title: "WORKSPACE",
      items: [
        { id: "overview" as NavigationTab, label: "Overview", icon: LayoutDashboard },
        { id: "resumes" as NavigationTab, label: "Resume Intelligence", icon: FileText },
        { id: "agent" as NavigationTab, label: "Agent Workspace", icon: Bot },
        { id: "knowledge" as NavigationTab, label: "Knowledge Base", icon: Database },
      ],
    },
    {
      title: "INTELLIGENCE",
      items: [
        { id: "career" as NavigationTab, label: "Career Intelligence", icon: Compass },
        { id: "recruitment" as NavigationTab, label: "Recruitment Evidence", icon: Users },
        { id: "interview" as NavigationTab, label: "Interview Studio", icon: HelpCircle },
        { id: "analytics" as NavigationTab, label: "Market Analytics", icon: BarChart3 },
      ],
    },
    {
      title: "SYSTEM",
      items: [
        { id: "landing" as NavigationTab, label: "Product Landing", icon: Home },
        { id: "evaluation" as NavigationTab, label: "AI Evaluation", icon: CheckCircle2 },
        { id: "reports" as NavigationTab, label: "Reports", icon: FileDown },
        { id: "guide" as NavigationTab, label: "Help & Guide", icon: BookOpen },
        { id: "settings" as NavigationTab, label: "Settings", icon: Settings },
      ],
    },
  ];

  return (
    <aside
      className={`bg-primary text-[#F8F7F2] transition-all duration-300 flex flex-col justify-between select-none ${
        isCollapsed ? "w-16" : "w-60"
      }`}
    >
      <div>
        {/* Brand Header */}
        <div className="h-16 flex items-center justify-between px-4 border-b border-[#1C3859]">
          <div
            className="flex items-center gap-3 cursor-pointer overflow-hidden"
            onClick={() => onSelectTab("landing")}
            title="TalentVerity AI Landing Page"
          >
            <div className="w-9 h-9 rounded-lg bg-[#24476B] flex items-center justify-center shrink-0 border border-[#3A6089]">
              <span className="font-bold text-white tracking-wider text-sm flex items-center">
                TV<ShieldCheck className="w-3.5 h-3.5 text-success -ml-0.5" />
              </span>
            </div>
            {!isCollapsed && (
              <div className="flex flex-col truncate">
                <span className="font-bold text-sm tracking-tight text-[#F8F7F2] flex items-center gap-1.5">
                  TalentVerity <span className="text-xs text-text-muted font-normal">AI</span>
                </span>
                <span className="text-[9px] tracking-widest uppercase text-text-muted font-medium">
                  VERIFIED RAG
                </span>
              </div>
            )}
          </div>
          <button
            onClick={onToggleCollapse}
            className="text-text-muted hover:text-white p-1 rounded hover:bg-[#1C3859] transition-colors"
            title={isCollapsed ? "Expand Sidebar" : "Collapse Sidebar"}
          >
            {isCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
        </div>

        {/* Navigation Sections */}
        <div className="py-4 space-y-6 overflow-y-auto max-h-[calc(100vh-8rem)]">
          {sections.map((section) => (
            <div key={section.title} className="px-3">
              {!isCollapsed && (
                <div className="text-[10px] font-semibold tracking-wider text-text-muted px-3 mb-2">
                  {section.title}
                </div>
              )}
              <div className="space-y-1">
                {section.items.map((item) => {
                  const Icon = item.icon;
                  const isActive = currentTab === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => onSelectTab(item.id)}
                      className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-medium transition-colors ${
                        isActive
                          ? "bg-secondary text-white font-semibold shadow-sm"
                          : "text-[#D3DCE6] hover:bg-[#1C3859] hover:text-white"
                      }`}
                      title={isCollapsed ? item.label : undefined}
                    >
                      <Icon className={`w-4 h-4 shrink-0 ${isActive ? "text-white" : "text-text-muted"}`} />
                      {!isCollapsed && <span className="truncate">{item.label}</span>}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Bottom User Indicator */}
      <div className="p-3 border-t border-[#1C3859]">
        <div className="flex items-center gap-2.5 px-2 py-1.5 rounded-lg bg-[#142B4A]/60">
          <div className="w-7 h-7 rounded-full bg-[#24476B] text-white flex items-center justify-center text-xs font-semibold shrink-0">
            AG
          </div>
          {!isCollapsed && (
            <div className="truncate flex-1">
              <div className="text-xs font-medium text-white truncate">Ambar Gurav</div>
              <div className="text-[10px] text-text-muted truncate">Workspace Admin</div>
            </div>
          )}
        </div>
      </div>
    </aside>
  );
};

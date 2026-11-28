import React, { useState, useEffect, useRef } from "react";
import {
  Send,
  Sparkles,
  ShieldCheck,
  CheckCircle2,
  FileText,
  Clock,
  Layers,
  ChevronDown,
  ChevronUp,
  AlertCircle,
  Database,
  HelpCircle,
  Code,
  Plus,
  MessageSquare,
  RefreshCw,
  FolderOpen,
} from "lucide-react";
import { AgentChatMessage } from "../types";
import { MarkdownRenderer } from "../components/common/MarkdownRenderer";
import { useAuth } from "../context/AuthContext";
import { useWorkspace } from "../context/WorkspaceContext";
import {
  listConversationsAPI,
  createConversationAPI,
  getConversationMessagesAPI,
  postConversationMessageAPI,
  listDocumentsAPI,
} from "../services/api";

export const AgentWorkspacePage: React.FC = () => {
  const { activeWorkspace } = useAuth();
  const { activeAnalysis, selectedJobDescription } = useWorkspace();
  const workspaceId = activeWorkspace?.id || "default";

  const [conversations, setConversations] = useState<any[]>([]);
  const [activeConvId, setActiveConvId] = useState<string | null>(null);
  const [messages, setMessages] = useState<AgentChatMessage[]>([]);
  const [inputQuery, setInputQuery] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [selectedCitation, setSelectedCitation] = useState<any>(null);
  const [workspaceDocs, setWorkspaceDocs] = useState<any[]>([]);
  const [isContextCollapsed, setIsContextCollapsed] = useState(false);
  const [queryError, setQueryError] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  const samplePrompts = [
    "What are my documented technical skills?",
    "Which job requirements are supported by my resume?",
    "Which required skills are not documented?",
    "What evidence supports my Python and backend experience?",
    "Generate interview questions based on my projects.",
    "Summarize key responsibilities from the authorized job description.",
  ];

  // Load conversations and workspace documents
  const loadWorkspaceContext = async () => {
    try {
      const [convs, docs] = await Promise.all([
        listConversationsAPI(workspaceId),
        listDocumentsAPI(workspaceId),
      ]);
      setConversations(convs);
      setWorkspaceDocs(docs);

      if (convs.length > 0 && !activeConvId) {
        setActiveConvId(convs[0].id);
        loadMessages(convs[0].id);
      } else if (convs.length === 0) {
        // Create initial conversation
        const title = activeAnalysis ? `Inquiry: ${activeAnalysis.jobTitle}` : "Document Intelligence Inquiry";
        const newConv = await createConversationAPI(workspaceId, title);
        setConversations([newConv]);
        setActiveConvId(newConv.id);
        setMessages([
          {
            id: "msg_welcome",
            role: "assistant",
            content:
              `Welcome to the **TalentVerity Agent Workspace**.\n\n` +
              `I execute grounded retrieval over documents authorized in workspace **${activeWorkspace?.name || "Default"}**.\n\n` +
              `Ask any question about candidate competencies, requirement coverage, or project claims.`,
            timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
            isVerified: true,
          },
        ]);
      }
    } catch (err) {
      console.warn("Could not load workspace agent context:", err);
    }
  };

  const loadMessages = async (convId: string) => {
    try {
      const msgs = await getConversationMessagesAPI(convId);
      if (msgs.length > 0) {
        setMessages(msgs);
      } else {
        setMessages([
          {
            id: "msg_welcome",
            role: "assistant",
            content:
              `Welcome to the **TalentVerity Agent Workspace**.\n\n` +
              `I execute grounded retrieval over documents authorized in workspace **${activeWorkspace?.name || "Default"}**.\n\n` +
              `Ask any question about candidate competencies, requirement coverage, or project claims.`,
            timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
            isVerified: true,
          },
        ]);
      }
    } catch (err) {
      console.warn("Could not load messages:", err);
    }
  };

  useEffect(() => {
    loadWorkspaceContext();
  }, [workspaceId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isProcessing]);

  const handleStartNewChat = async () => {
    const title = `Inquiry ${new Date().toLocaleDateString([], { month: "short", day: "numeric" })}`;
    try {
      const newConv = await createConversationAPI(workspaceId, title);
      setConversations([newConv, ...conversations]);
      setActiveConvId(newConv.id);
      setMessages([
        {
          id: `msg_welcome_${newConv.id}`,
          role: "assistant",
          content:
            `New session initialized in **${activeWorkspace?.name || "Default Workspace"}**.\n\n` +
            `Ask questions across all indexed resumes and job descriptions.`,
          timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
          isVerified: true,
        },
      ]);
    } catch (err) {
      console.error("New chat error:", err);
    }
  };

  const handleSendMessage = async (textToSend?: string) => {
    const query = textToSend || inputQuery;
    if (!query.trim() || isProcessing) return;

    setInputQuery("");
    setQueryError(null);

    // Optimistic user message
    const userMsg: AgentChatMessage = {
      id: `user_${Date.now()}`,
      role: "user",
      content: query,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };
    setMessages((prev) => [...prev, userMsg]);
    setIsProcessing(true);

    try {
      let targetConvId: string = activeConvId || "";
      if (!targetConvId) {
        const newConv = await createConversationAPI(workspaceId, query.slice(0, 30));
        targetConvId = newConv.id;
        setActiveConvId(newConv.id);
        setConversations((prev) => [newConv, ...prev]);
      }

      const asstMsg = await postConversationMessageAPI(targetConvId, {
        query,
        workspace_id: workspaceId,
        job_text: activeAnalysis?.jobDescription || selectedJobDescription || undefined,
      });

      setMessages((prev) => [...prev, asstMsg]);
    } catch (err: any) {
      console.error("Agent query failed:", err);
      setQueryError(err.message || "Query failed. Please verify that documents are uploaded and indexed.");
      setMessages((prev) => [
        ...prev,
        {
          id: `err_${Date.now()}`,
          role: "assistant",
          content: `⚠️ **Query Execution Notice**: ${err.message || "Unable to complete retrieval. Please verify that your workspace contains uploaded documents."}`,
          timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
          isVerified: false,
        },
      ]);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-background overflow-hidden">
      {/* VISIBLE CONTEXT PANEL */}
      <div className="bg-surface border-b border-border p-4 shrink-0 shadow-xs">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-selected flex items-center justify-center text-primary font-bold">
              <Database className="w-4 h-4 text-secondary" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-text-primary">
                  Context: {activeWorkspace?.name || "Default Workspace"}
                </span>
                <span className="w-1.5 h-1.5 rounded-full bg-success"></span>
                <span className="text-[11px] text-text-muted">
                  {workspaceDocs.length} document{workspaceDocs.length === 1 ? "" : "s"} indexed
                </span>
              </div>
              <div className="text-[11px] text-text-secondary flex items-center gap-2 truncate">
                {activeAnalysis ? (
                  <span>
                    Linked Analysis: <strong>{activeAnalysis.jobTitle}</strong> ({activeAnalysis.results?.length || 0} candidates)
                  </span>
                ) : (
                  <span>General Document Intelligence • Grounded hybrid retrieval active</span>
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleStartNewChat}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-surface-muted hover:bg-surface text-text-primary border border-border rounded-lg text-xs font-semibold transition-colors"
            >
              <Plus className="w-3.5 h-3.5 text-primary" />
              <span>New Thread</span>
            </button>

            <button
              onClick={() => setIsContextCollapsed(!isContextCollapsed)}
              className="p-1.5 text-text-muted hover:text-text-primary rounded-lg"
              title="Toggle Context Details"
            >
              {isContextCollapsed ? <ChevronDown className="w-4 h-4" /> : <ChevronUp className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Expandable Document Context Details */}
        {!isContextCollapsed && (
          <div className="mt-3 pt-3 border-t border-border grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <div className="p-2 bg-surface-muted/40 rounded border border-border">
              <span className="text-text-muted text-[10px] uppercase font-bold block">Authorized Resumes</span>
              <span className="font-semibold text-text-primary truncate block">
                {workspaceDocs.filter((d) => d.file_type === "pdf" || d.file_type === "docx").length > 0
                  ? workspaceDocs.filter((d) => d.file_type === "pdf" || d.file_type === "docx").map((d) => d.filename).join(", ")
                  : "No resumes uploaded in workspace"}
              </span>
            </div>

            <div className="p-2 bg-surface-muted/40 rounded border border-border">
              <span className="text-text-muted text-[10px] uppercase font-bold block">Active Role Target</span>
              <span className="font-semibold text-text-primary truncate block">
                {activeAnalysis?.jobTitle || "Configured via Resume Intelligence"}
              </span>
            </div>

            <div className="p-2 bg-surface-muted/40 rounded border border-border">
              <span className="text-text-muted text-[10px] uppercase font-bold block">Verification Standard</span>
              <span className="font-semibold text-success flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5" /> Deterministic Substring Grounding
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Main Conversation & Sidebar Layout */}
      <div className="flex-1 flex overflow-hidden">
        {/* Threads Sidebar */}
        {conversations.length > 1 && (
          <div className="w-56 border-r border-border bg-surface-muted/20 p-3 overflow-y-auto hidden md:block shrink-0 space-y-1">
            <div className="text-[10px] font-bold text-text-muted uppercase tracking-wider px-2 py-1">
              Conversations
            </div>
            {conversations.map((conv) => (
              <button
                key={conv.id}
                onClick={() => {
                  setActiveConvId(conv.id);
                  loadMessages(conv.id);
                }}
                className={`w-full text-left p-2 rounded-lg text-xs truncate flex items-center gap-2 transition-colors ${
                  activeConvId === conv.id
                    ? "bg-selected text-primary font-bold border border-border"
                    : "text-text-secondary hover:bg-surface-muted hover:text-text-primary"
                }`}
              >
                <MessageSquare className="w-3.5 h-3.5 shrink-0 text-text-muted" />
                <span className="truncate">{conv.title}</span>
              </button>
            ))}
          </div>
        )}

        {/* Chat Stream Area */}
        <div className="flex-1 flex flex-col h-full overflow-hidden">
          <div className="flex-1 overflow-y-auto p-6 space-y-6">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex gap-4 max-w-4xl mx-auto ${
                  msg.role === "user" ? "flex-row-reverse" : "flex-row"
                }`}
              >
                {/* Avatar */}
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 text-xs font-bold ${
                    msg.role === "user"
                      ? "bg-primary text-white"
                      : "bg-surface-muted border border-border text-primary"
                  }`}
                >
                  {msg.role === "user" ? "YOU" : "TV"}
                </div>

                {/* Message Body */}
                <div
                  className={`flex-1 rounded-xl p-5 border shadow-2xs space-y-3 ${
                    msg.role === "user"
                      ? "bg-primary text-white border-primary"
                      : "bg-surface text-text-primary border-border"
                  }`}
                >
                  {/* Rich Rendered Content */}
                  <div className={`text-xs ${msg.role === "user" ? "text-white" : "text-text-primary"}`}>
                    <MarkdownRenderer content={msg.content} />
                  </div>

                  {/* Agentic Execution Stages (Only for Assistant messages) */}
                  {msg.stages && msg.stages.length > 0 && (
                    <div className="p-3 bg-surface-muted/50 rounded-lg border border-border space-y-1.5 text-[11px]">
                      <div className="font-bold text-text-secondary flex items-center gap-1.5">
                        <Sparkles className="w-3.5 h-3.5 text-secondary" />
                        <span>Agentic Execution Pipeline</span>
                      </div>
                      <div className="space-y-1 text-text-muted">
                        {msg.stages.map((stage, sIdx) => (
                          <div key={sIdx} className="flex items-center gap-1.5">
                            <CheckCircle2 className="w-3 h-3 text-success shrink-0" />
                            <span>{stage}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Verified Citations List */}
                  {msg.citations && msg.citations.length > 0 && (
                    <div className="pt-2 border-t border-border flex flex-wrap gap-2">
                      {msg.citations.map((c, cIdx) => (
                        <button
                          key={cIdx}
                          onClick={() => setSelectedCitation(c)}
                          className="flex items-center gap-1.5 px-2.5 py-1 bg-surface-muted hover:bg-selected border border-border rounded text-[11px] text-secondary font-medium transition-colors"
                        >
                          <ShieldCheck className="w-3 h-3 text-success" />
                          <span>
                            Source Citation: {c.section} ({(c.confidence * 100).toFixed(0)}%)
                          </span>
                        </button>
                      ))}
                    </div>
                  )}

                  {/* Timestamp & Verification Indicator */}
                  <div
                    className={`text-[10px] flex items-center justify-between ${
                      msg.role === "user" ? "text-white/70" : "text-text-muted"
                    }`}
                  >
                    <span>{msg.timestamp}</span>
                    {msg.isVerified && msg.role !== "user" && (
                      <span className="flex items-center gap-1 text-success font-semibold">
                        <ShieldCheck className="w-3 h-3" /> Factual Substring Grounding
                      </span>
                    )}
                  </div>
                </div>
              </div>
            ))}

            {isProcessing && (
              <div className="flex gap-4 max-w-4xl mx-auto">
                <div className="w-8 h-8 rounded-full bg-surface-muted border border-border flex items-center justify-center text-xs font-bold text-primary">
                  TV
                </div>
                <div className="p-4 bg-surface rounded-xl border border-border shadow-xs flex items-center gap-3 text-xs text-text-secondary">
                  <Clock className="w-4 h-4 animate-spin text-secondary" />
                  <span>Retrieving authorized chunks and validating citation offsets...</span>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Prompt Suggestions (Pills) */}
          {messages.length <= 3 && (
            <div className="px-6 py-2 border-t border-border bg-surface-muted/30">
              <div className="max-w-4xl mx-auto">
                <div className="text-[10px] font-bold text-text-muted uppercase tracking-wider mb-2">
                  Suggested Evidence Questions
                </div>
                <div className="flex flex-wrap gap-2">
                  {samplePrompts.map((p, pIdx) => (
                    <button
                      key={pIdx}
                      onClick={() => handleSendMessage(p)}
                      className="text-xs px-3 py-1.5 bg-surface hover:bg-surface-muted text-text-primary border border-border rounded-lg shadow-2xs transition-colors text-left"
                    >
                      {p}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Input Box Footer */}
          <div className="p-4 bg-surface border-t border-border shrink-0">
            <div className="max-w-4xl mx-auto flex gap-3">
              <input
                type="text"
                value={inputQuery}
                onChange={(e) => setInputQuery(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && handleSendMessage()}
                placeholder="Ask any question grounded in your authorized resumes and job specifications..."
                className="flex-1 text-xs p-3 bg-surface border border-border rounded-lg text-text-primary focus:ring-1 focus:ring-primary focus:border-primary outline-none"
              />
              <button
                onClick={() => handleSendMessage()}
                disabled={isProcessing || !inputQuery.trim()}
                className="px-4 py-3 bg-primary hover:bg-primary-hover text-white rounded-lg font-bold text-xs shadow-xs disabled:opacity-50 transition-colors flex items-center gap-2"
              >
                <span>Ask</span>
                <Send className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Citation Inspection Drawer */}
      {selectedCitation && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <div className="bg-surface rounded-xl border border-border shadow-2xl max-w-lg w-full p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-border pb-3">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-success" />
                <h3 className="text-sm font-bold text-text-primary">Grounded Citation Verification</h3>
              </div>
              <button
                onClick={() => setSelectedCitation(null)}
                className="text-xs text-text-muted hover:text-text-primary font-bold px-2 py-1"
              >
                ✕ Close
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <span className="text-text-muted block text-[10px] uppercase font-bold">Document Source Section</span>
                <span className="font-semibold text-text-primary">{selectedCitation.section}</span>
              </div>

              <div>
                <span className="text-text-muted block text-[10px] uppercase font-bold">Verbatim Source Excerpt</span>
                <blockquote className="p-3 bg-surface-muted rounded border-l-4 border-secondary font-mono text-[11px] text-text-primary mt-1">
                  "{selectedCitation.excerpt}"
                </blockquote>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-border">
                <span className="text-text-muted">Citation Confidence</span>
                <span className="font-bold text-secondary">
                  {(selectedCitation.confidence * 100).toFixed(0)}% Substring Grounded
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

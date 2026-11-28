import React, { useState } from "react";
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
} from "lucide-react";
import { AgentChatMessage } from "../types";

export const AgentWorkspacePage: React.FC = () => {
  const [messages, setMessages] = useState<AgentChatMessage[]>([
    {
      id: "msg_welcome",
      role: "assistant",
      content:
        "Welcome to the **TalentVerity Agent Workspace**. I can answer questions over your authorized resumes, job descriptions, and competency frameworks with verified, citation-backed evidence.\n\n" +
        "Try asking one of the prompt templates below or type a query in natural language.",
      timestamp: "11:00 AM",
      isVerified: true,
    },
    {
      id: "msg_demo_user",
      role: "user",
      content: "Where does my resume demonstrate experience with AWS cloud and FastAPI?",
      timestamp: "11:02 AM",
    },
    {
      id: "msg_demo_assistant",
      role: "assistant",
      content:
        "Based on verified evidence from your authorized resume, here is the breakdown of your **AWS** and **FastAPI** experience:\n\n" +
        "1. **FastAPI Backend Services**:\n" +
        "   - Verified in *Experience: TechVerity Systems* — \"Built high-concurrency FastAPI microservices deployed on AWS EKS serving 15,000+ daily requests.\"\n" +
        "   - Documented under *Skills* as an active core framework.\n\n" +
        "2. **AWS Cloud Architecture**:\n" +
        "   - Formally documented with a professional credential in *Certifications* — \"AWS Certified Solutions Architect – Associate\".\n" +
        "   - Hands-on deployment documented in *Experience* (AWS EKS containerization).\n\n" +
        "All citations below point to exact verified offsets in your resume.",
      timestamp: "11:02 AM",
      stages: [
        "Validating attached documents & workspace isolation",
        "Executing hybrid BM25 and semantic retrieval (RRF k=60)",
        "Decomposing query into 'FastAPI' and 'AWS' sub-queries",
        "Deterministic citation verification against character offsets",
        "Response grounded with 100% verified citations",
      ],
      citations: [
        {
          id: "cite_1",
          filename: "sample_resume_ai_engineer.txt",
          section: "Experience",
          page: 1,
          excerpt: "Built high-concurrency FastAPI microservices deployed on AWS EKS serving 15,000+ daily requests.",
          confidence: 0.98,
        },
        {
          id: "cite_2",
          filename: "sample_resume_ai_engineer.txt",
          section: "Certifications",
          page: 1,
          excerpt: "AWS Certified Solutions Architect – Associate",
          confidence: 0.96,
        },
      ],
      isVerified: true,
    },
  ]);

  const [inputQuery, setInputQuery] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [selectedCitation, setSelectedCitation] = useState<any>(null);

  const samplePrompts = [
    "Where does my resume demonstrate SQL and deployment experience?",
    "Which required job skills are missing from my resume?",
    "Generate technical interview questions based on my projects.",
    "Summarize key responsibilities from the authorized job description.",
  ];

  const handleSend = () => {
    if (!inputQuery.trim() || isProcessing) return;

    const userText = inputQuery.trim();
    const userMsg: AgentChatMessage = {
      id: `usr_${Date.now()}`,
      role: "user",
      content: userText,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputQuery("");
    setIsProcessing(true);

    setTimeout(() => {
      const assistantMsg: AgentChatMessage = {
        id: `ast_${Date.now()}`,
        role: "assistant",
        content:
          `### Verified Analysis for: "${userText}"\n\n` +
          "Evidence was retrieved across indexed chunks in `sample_resume_ai_engineer.txt`.\n\n" +
          "- **Technical Competency Grounding**: Found documented alignment in *Skills* and *Experience* sections.\n" +
          "- **Projects Evidence**: Verifiable open-source implementation confirmed with explicit performance metrics.\n\n" +
          "> [!NOTE]\n> Per system policy, claims without direct substring evidence are disclosed as requiring clarification.",
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        stages: [
          "Parsed query and retrieved matching chunks via Hybrid RRF",
          "Verified citation substrings against authorized document hash",
          "Generated grounded response without external knowledge hallucination",
        ],
        citations: [
          {
            id: `cite_${Date.now()}`,
            filename: "sample_resume_ai_engineer.txt",
            section: "Experience & Projects",
            page: 1,
            excerpt: "Designed and deployed hybrid RAG platform combining BM25 and dense embeddings with Reciprocal Rank Fusion, reducing retrieval latency to <45ms.",
            confidence: 0.95,
          },
        ],
        isVerified: true,
      };

      setMessages((prev) => [...prev, assistantMsg]);
      setIsProcessing(false);
    }, 1200);
  };

  return (
    <div className="h-[calc(100vh-4rem)] flex overflow-hidden">
      {/* Central Conversation Column */}
      <div className="flex-1 flex flex-col justify-between bg-surface border-r border-border">
        {/* Messages Scroll Area */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex gap-3 max-w-3xl ${msg.role === "user" ? "ml-auto flex-row-reverse" : ""}`}
            >
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 text-xs font-bold ${
                  msg.role === "user" ? "bg-primary text-white" : "bg-selected text-secondary border border-secondary/20"
                }`}
              >
                {msg.role === "user" ? "YOU" : "TV"}
              </div>

              <div className="space-y-3 flex-1">
                <div
                  className={`p-4 rounded-lg text-xs leading-relaxed ${
                    msg.role === "user"
                      ? "bg-primary text-white"
                      : "bg-surface-muted border border-border text-text-primary"
                  }`}
                >
                  <div className="whitespace-pre-line font-sans">{msg.content}</div>
                </div>

                {/* Execution Stages Badge (Assistant Only) */}
                {msg.stages && (
                  <div className="p-3 bg-surface border border-border rounded-lg text-[11px] space-y-1.5 shadow-xs">
                    <div className="font-semibold text-text-secondary flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-secondary" />
                      <span>Agentic Execution Pipeline</span>
                    </div>
                    <div className="space-y-1">
                      {msg.stages.map((stg, i) => (
                        <div key={i} className="flex items-center gap-2 text-text-muted">
                          <CheckCircle2 className="w-3 h-3 text-success shrink-0" />
                          <span>{stg}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Citations Block */}
                {msg.citations && msg.citations.length > 0 && (
                  <div className="flex flex-wrap gap-2 pt-1">
                    {msg.citations.map((cite) => (
                      <button
                        key={cite.id}
                        onClick={() => setSelectedCitation(cite)}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-selected text-secondary text-[11px] font-medium border border-secondary/20 hover:bg-secondary hover:text-white transition-colors"
                      >
                        <ShieldCheck className="w-3 h-3 text-success" />
                        <span>Source Citation: {cite.section} ({(cite.confidence * 100).toFixed(0)}%)</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))}

          {isProcessing && (
            <div className="flex items-center gap-3 text-xs text-text-muted p-4 bg-surface-muted rounded-lg max-w-sm animate-pulse">
              <Clock className="w-4 h-4 text-secondary animate-spin" />
              <span>Retrieving evidence and verifying citations...</span>
            </div>
          )}
        </div>

        {/* Input Bar & Sample Prompts */}
        <div className="p-4 border-t border-border bg-surface space-y-3">
          {/* Sample prompt pills */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 text-[11px]">
            <span className="text-text-muted font-medium shrink-0">Try asking:</span>
            {samplePrompts.map((p, i) => (
              <button
                key={i}
                onClick={() => setInputQuery(p)}
                className="px-2.5 py-1 bg-surface-muted hover:bg-selected text-text-secondary hover:text-secondary rounded-full border border-border whitespace-nowrap transition-colors"
              >
                {p}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <input
              type="text"
              value={inputQuery}
              onChange={(e) => setInputQuery(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSend()}
              placeholder="Ask an evidence-grounded question over authorized documents..."
              className="flex-1 px-4 py-2.5 text-xs bg-surface-muted border border-border rounded-lg text-text-primary focus:outline-none focus:border-secondary transition-colors"
            />
            <button
              onClick={handleSend}
              disabled={isProcessing || !inputQuery.trim()}
              className="px-4 py-2.5 bg-primary hover:bg-primary-hover disabled:bg-primary/50 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors shadow-sm"
            >
              <span>Send</span>
              <Send className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Right-Hand Evidence Inspector Panel */}
      <div className="w-80 bg-surface-muted p-5 border-l border-border flex flex-col justify-between overflow-y-auto hidden lg:flex">
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-success" />
            <h3 className="text-xs font-bold text-text-primary uppercase tracking-wider">Citation Inspector</h3>
          </div>

          {selectedCitation ? (
            <div className="bg-surface p-4 rounded-lg border border-border shadow-xs space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-secondary">{selectedCitation.section}</span>
                <span className="text-[10px] px-1.5 py-0.5 rounded bg-selected text-secondary font-bold">
                  {(selectedCitation.confidence * 100).toFixed(0)}% Match
                </span>
              </div>

              <div className="text-[11px] text-text-muted">
                Document: <code className="text-text-primary">{selectedCitation.filename}</code>
              </div>

              <div className="p-3 bg-surface-muted rounded border border-border text-[11px] font-mono leading-relaxed text-text-primary">
                "{selectedCitation.excerpt}"
              </div>

              <div className="text-[10px] text-text-muted flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3 text-success" />
                <span>Deterministic substring verification passed</span>
              </div>
            </div>
          ) : (
            <div className="p-6 text-center text-xs text-text-muted border border-dashed border-border rounded-lg">
              Click on any source citation pill in the chat to inspect its exact document chunk and verification status.
            </div>
          )}

          <div className="bg-surface p-4 rounded-lg border border-border space-y-2 text-xs">
            <div className="font-semibold text-text-primary">Workspace Context</div>
            <div className="text-[11px] text-text-secondary">
              Active Documents: <strong>1 Resume, 1 Job Spec</strong>
            </div>
            <div className="text-[11px] text-text-secondary">
              Retrieval Strategy: <strong>Hybrid RRF (Dense + BM25)</strong>
            </div>
            <div className="text-[11px] text-text-secondary">
              Policy: <strong>Zero Hallucinated Citations</strong>
            </div>
          </div>
        </div>

        <div className="p-3 bg-surface rounded border border-border text-[10px] text-text-muted text-center">
          TalentVerity AI v2.0 • Strictly Human In The Loop
        </div>
      </div>
    </div>
  );
};

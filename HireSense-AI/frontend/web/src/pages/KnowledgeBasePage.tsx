import React, { useEffect, useState, useRef } from "react";
import { Database, Upload, FileText, Trash2, CheckCircle2, Clock, Search, ShieldCheck, AlertCircle, Loader2 } from "lucide-react";
import { useAuth } from "../context/AuthContext";

interface DocumentItem {
  id: string;
  filename: string;
  file_type: string;
  file_size_kb: number;
  char_count: number;
  content_hash: string;
  status: string;
  created_at: string;
}

export const KnowledgeBasePage: React.FC = () => {
  const { activeWorkspace, token } = useAuth();
  const [documents, setDocuments] = useState<DocumentItem[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const fetchDocuments = () => {
    const wsId = activeWorkspace?.id || "default";
    setIsLoading(true);
    fetch(`/api/v2/documents?workspace_id=${wsId}`)
      .then((res) => (res.ok ? res.json() : Promise.reject()))
      .then((data) => {
        setDocuments(data);
        setIsLoading(false);
      })
      .catch(() => {
        setDocuments([]);
        setIsLoading(false);
      });
  };

  useEffect(() => {
    fetchDocuments();
  }, [activeWorkspace?.id]);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setError(null);
    setIsUploading(true);

    const file = files[0];
    const formData = new FormData();
    formData.append("file", file);
    formData.append("workspace_id", activeWorkspace?.id || "default");

    try {
      const headers: Record<string, string> = {};
      if (token) headers["Authorization"] = `Bearer ${token}`;

      const res = await fetch("/api/v2/documents/upload", {
        method: "POST",
        headers,
        body: formData,
      });

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.detail || "Upload failed");
      }

      fetchDocuments();
    } catch (err: any) {
      setError(err.message || "Failed to upload document.");
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this document and its indexed chunks?")) return;

    try {
      const res = await fetch(`/api/v2/documents/${id}?workspace_id=${activeWorkspace?.id || "default"}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setDocuments((prev) => prev.filter((d) => d.id !== id));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const filteredDocs = documents.filter((d) =>
    d.filename.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-6">
      {/* Top Banner */}
      <div className="bg-surface p-6 rounded-lg border border-border shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-bold text-text-primary">Knowledge Base & Verified Documents</h2>
          <p className="text-xs text-text-secondary mt-0.5">
            Active workspace: <strong className="text-text-primary">{activeWorkspace?.name || "Default Workspace"}</strong>. Indexed chunks are isolated from other accounts.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileUpload}
            accept=".pdf,.docx,.txt,.md"
            className="hidden"
          />
          <button
            onClick={() => fileInputRef.current?.click()}
            disabled={isUploading}
            className="flex items-center gap-2 px-4 py-2 bg-primary hover:bg-primary-hover text-white text-xs font-semibold rounded-lg shadow-xs transition-colors disabled:opacity-50"
          >
            {isUploading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Upload className="w-3.5 h-3.5" />}
            <span>{isUploading ? "Indexing..." : "Upload Document"}</span>
          </button>
        </div>
      </div>

      {error && (
        <div className="p-3 bg-[#FDE8E8] border border-error/20 rounded-lg text-error text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Search and Filters */}
      <div className="flex items-center justify-between gap-4">
        <div className="relative flex-1 max-w-sm">
          <Search className="w-3.5 h-3.5 text-text-muted absolute left-3 top-2.5" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search documents by filename..."
            className="w-full pl-9 pr-3 py-1.5 bg-surface rounded-lg border border-border text-xs text-text-primary placeholder:text-text-muted focus:outline-hidden focus:border-secondary transition-colors"
          />
        </div>
        <span className="text-xs text-text-secondary font-medium">
          {filteredDocs.length} {filteredDocs.length === 1 ? "document" : "documents"} indexed
        </span>
      </div>

      {/* Document List */}
      {isLoading ? (
        <div className="p-12 text-center text-xs text-text-muted">Loading workspace documents...</div>
      ) : filteredDocs.length === 0 ? (
        <div className="bg-surface p-12 rounded-xl border border-dashed border-border text-center space-y-3">
          <FileText className="w-8 h-8 text-text-muted mx-auto opacity-50" />
          <div className="text-sm font-semibold text-text-primary">No Documents Indexed</div>
          <p className="text-xs text-text-secondary max-w-md mx-auto">
            Upload your candidate resumes or target job descriptions (.pdf, .docx, .txt) to index them into this workspace.
          </p>
          <button
            onClick={() => fileInputRef.current?.click()}
            className="mt-2 px-4 py-2 bg-primary hover:bg-primary-hover text-white text-xs font-semibold rounded-lg shadow-xs transition-colors"
          >
            + Upload Document
          </button>
        </div>
      ) : (
        <div className="bg-surface rounded-lg border border-border shadow-xs overflow-hidden">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-border bg-surface-muted/40 text-text-muted font-semibold">
                <th className="py-3 px-4">Filename</th>
                <th className="py-3 px-4">Size</th>
                <th className="py-3 px-4">Characters</th>
                <th className="py-3 px-4">Content Hash</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filteredDocs.map((doc) => (
                <tr key={doc.id} className="hover:bg-surface-muted/30 transition-colors">
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-2">
                      <FileText className="w-4 h-4 text-secondary shrink-0" />
                      <span className="font-semibold text-text-primary">{doc.filename}</span>
                    </div>
                  </td>
                  <td className="py-3 px-4 text-text-secondary">{doc.file_size_kb} KB</td>
                  <td className="py-3 px-4 text-text-secondary">{doc.char_count.toLocaleString()}</td>
                  <td className="py-3 px-4 font-mono text-[11px] text-text-muted">{doc.content_hash}</td>
                  <td className="py-3 px-4">
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold bg-[#E7F3ED] text-success">
                      <CheckCircle2 className="w-3 h-3" />
                      Ready
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right">
                    <button
                      onClick={() => handleDelete(doc.id)}
                      className="p-1 rounded text-text-muted hover:text-error hover:bg-surface-muted transition-colors"
                      title="Delete Document"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

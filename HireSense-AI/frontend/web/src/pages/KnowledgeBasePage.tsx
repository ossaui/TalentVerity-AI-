import React, { useState } from "react";
import { Database, Upload, FileText, Trash2, CheckCircle2, Clock, Search, ShieldCheck } from "lucide-react";
import { DocumentRecord } from "../types";

export const KnowledgeBasePage: React.FC = () => {
  const [documents, setDocuments] = useState<DocumentRecord[]>([
    {
      id: "doc_1",
      filename: "sample_resume_ai_engineer.txt",
      fileType: "txt",
      fileSizeKb: 2.4,
      uploadDate: "2026-11-28 10:15",
      charCount: 1680,
      contentHash: "2ccdee5edd94a131",
      isScanned: false,
      status: "indexed",
    },
    {
      id: "doc_2",
      filename: "sample_job_ai_architect.txt",
      fileType: "txt",
      fileSizeKb: 1.8,
      uploadDate: "2026-11-28 10:18",
      charCount: 1220,
      contentHash: "8f4a10bc399d4e12",
      isScanned: false,
      status: "indexed",
    },
    {
      id: "doc_3",
      filename: "TalentVerity_Hiring_Guidelines_2026.pdf",
      fileType: "pdf",
      fileSizeKb: 145.2,
      uploadDate: "2026-11-27 16:40",
      charCount: 8400,
      contentHash: "7b19a0cc8491ef33",
      isScanned: false,
      status: "indexed",
    },
  ]);

  const [searchTerm, setSearchTerm] = useState("");

  const filteredDocs = documents.filter((d) =>
    d.filename.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleDelete = (id: string) => {
    setDocuments((prev) => prev.filter((d) => d.id !== id));
  };

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-6">
      {/* Top Banner & Upload Action */}
      <div className="bg-surface p-6 rounded-lg border border-border shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-bold text-text-primary">Knowledge Management & Document Store</h2>
          <p className="text-xs text-text-secondary">
            Manage authorized career documents, resumes, and hiring guidelines indexed in this workspace.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <label className="flex items-center gap-1.5 px-4 py-2 bg-primary hover:bg-primary-hover text-white text-xs font-semibold rounded-lg shadow-sm cursor-pointer transition-colors">
            <Upload className="w-3.5 h-3.5" />
            <span>Upload Document</span>
            <input type="file" className="hidden" />
          </label>
        </div>
      </div>

      {/* Document Table Card */}
      <div className="bg-surface p-6 rounded-lg border border-border shadow-sm space-y-4">
        {/* Search & Filter Header */}
        <div className="flex items-center justify-between gap-4">
          <div className="relative flex-1 max-w-sm">
            <Search className="w-3.5 h-3.5 text-text-muted absolute left-3 top-2.5" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search documents by name or keyword..."
              className="w-full pl-9 pr-3 py-1.5 text-xs bg-surface-muted border border-border rounded-lg text-text-primary focus:outline-none focus:border-secondary"
            />
          </div>

          <div className="text-xs text-text-muted">
            Total Indexed: <strong>{filteredDocs.length}</strong>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-border text-text-muted font-semibold">
                <th className="py-2.5 px-3">Document Name</th>
                <th className="py-2.5 px-3">Type</th>
                <th className="py-2.5 px-3">Size</th>
                <th className="py-2.5 px-3">SHA-256 Fingerprint</th>
                <th className="py-2.5 px-3">Indexed Timestamp</th>
                <th className="py-2.5 px-3">Status</th>
                <th className="py-2.5 px-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filteredDocs.map((doc) => (
                <tr key={doc.id} className="hover:bg-surface-muted/50 transition-colors">
                  <td className="py-3 px-3 font-semibold text-text-primary flex items-center gap-2">
                    <FileText className="w-4 h-4 text-secondary shrink-0" />
                    <span className="truncate">{doc.filename}</span>
                  </td>
                  <td className="py-3 px-3 uppercase text-[10px] font-bold text-text-muted">{doc.fileType}</td>
                  <td className="py-3 px-3 text-text-secondary">{doc.fileSizeKb} KB</td>
                  <td className="py-3 px-3 font-mono text-[11px] text-text-muted">{doc.contentHash}</td>
                  <td className="py-3 px-3 text-text-secondary">{doc.uploadDate}</td>
                  <td className="py-3 px-3">
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-semibold bg-[#E7F3ED] text-success">
                      <CheckCircle2 className="w-3 h-3 text-success" />
                      Indexed
                    </span>
                  </td>
                  <td className="py-3 px-3 text-right">
                    <button
                      onClick={() => handleDelete(doc.id)}
                      className="text-text-muted hover:text-error p-1 rounded transition-colors"
                      title="Delete document and remove associated chunks"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

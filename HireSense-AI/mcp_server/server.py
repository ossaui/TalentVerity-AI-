#!/usr/bin/env python3
"""
TalentVerity AI — Model Context Protocol (MCP) Server.
Exposes evidence-grounded talent and document intelligence tools over JSON-RPC (stdio transport).
"""

from __future__ import annotations

import json
import os
import sys
from pathlib import Path
from typing import Any

# Ensure project root is in sys.path
core_path = Path(__file__).resolve().parents[1]
if str(core_path) not in sys.path:
    sys.path.insert(0, str(core_path))

try:
    from talentverity_core.chunking.chunker import chunk_resume
    from talentverity_core.evidence.analyzer import EvidenceAnalyzer
    from talentverity_core.evidence.interview_generator import generate_grounded_interview_questions
    from talentverity_core.parsing.job_parser import parse_job_description
    from talentverity_core.parsing.resume_parser import parse_resume_bytes
    from talentverity_core.retrieval.hybrid_fusion import HybridRetriever
    from talentverity_core.scoring.ats_scorer import score_candidate
    HAS_CORE = True
except ImportError:
    HAS_CORE = False

MCP_TOOLS = [
    {
        "name": "parse_resume",
        "description": "Parse a resume document (text or base64) into structured candidate details, skills, experience, and education.",
        "inputSchema": {
            "type": "object",
            "properties": {
                "resume_text": {"type": "string", "description": "Raw resume text content"},
                "filename": {"type": "string", "description": "Optional resume filename", "default": "resume.txt"}
            },
            "required": ["resume_text"]
        }
    },
    {
        "name": "analyse_job_description",
        "description": "Extract structured qualifications, required skills, preferred skills, education, and responsibilities from a job description.",
        "inputSchema": {
            "type": "object",
            "properties": {
                "job_text": {"type": "string", "description": "Raw job description text"},
                "job_title": {"type": "string", "description": "Role title", "default": "Target Role"}
            },
            "required": ["job_text"]
        }
    },
    {
        "name": "retrieve_resume_evidence",
        "description": "Search candidate resume chunks using Hybrid RRF (BM25 + Dense) to find verified evidence for a requirement.",
        "inputSchema": {
            "type": "object",
            "properties": {
                "resume_text": {"type": "string", "description": "Candidate resume text"},
                "requirement": {"type": "string", "description": "Specific qualification or skill to verify"},
                "top_k": {"type": "integer", "description": "Max evidence chunks to retrieve", "default": 3}
            },
            "required": ["resume_text", "requirement"]
        }
    },
    {
        "name": "analyse_resume_compatibility",
        "description": "Calculate evidence status matrix and compatibility indicators between resume and job description.",
        "inputSchema": {
            "type": "object",
            "properties": {
                "resume_text": {"type": "string", "description": "Resume text"},
                "job_text": {"type": "string", "description": "Job description text"}
            },
            "required": ["resume_text", "job_text"]
        }
    },
    {
        "name": "generate_interview_guide",
        "description": "Generate technical and architectural interview questions grounded strictly in candidate projects and role challenges.",
        "inputSchema": {
            "type": "object",
            "properties": {
                "resume_text": {"type": "string", "description": "Resume text"},
                "job_text": {"type": "string", "description": "Job description text"},
                "max_questions": {"type": "integer", "description": "Max questions to produce", "default": 5}
            },
            "required": ["resume_text", "job_text"]
        }
    }
]


def handle_tool_call(tool_name: str, arguments: dict[str, Any]) -> dict[str, Any]:
    if tool_name == "parse_resume":
        text = arguments.get("resume_text", "")
        filename = arguments.get("filename", "resume.txt")
        profile = parse_resume_bytes(filename, text.encode("utf-8"))
        return {
            "name": profile.name,
            "email": profile.email,
            "phone": profile.phone,
            "skills": profile.skills,
            "experience_count": len(profile.experience),
            "projects_count": len(profile.projects),
            "education": profile.education,
            "certifications": profile.certifications,
        }

    elif tool_name == "analyse_job_description":
        text = arguments.get("job_text", "")
        title = arguments.get("job_title", "Target Role")
        job = parse_job_description(title, text)
        return {
            "title": job.title,
            "required_skills": job.required_skills,
            "preferred_skills": job.preferred_skills,
            "education": job.education,
            "min_years_experience": job.min_years_experience,
            "responsibilities": job.responsibilities,
        }

    elif tool_name == "retrieve_resume_evidence":
        text = arguments.get("resume_text", "")
        req = arguments.get("requirement", "")
        top_k = arguments.get("top_k", 3)
        profile = parse_resume_bytes("resume.txt", text.encode("utf-8"))
        chunks = chunk_resume(profile, document_id="doc_res")
        retriever = HybridRetriever(chunks)
        hits = retriever.search(query=req, top_k=top_k)
        return {
            "requirement": req,
            "hits": [
                {
                    "section": c.section_name,
                    "excerpt": c.text[:250],
                    "confidence": round(score, 2),
                    "method": method.value,
                }
                for c, score, method in hits
            ]
        }

    elif tool_name == "analyse_resume_compatibility":
        r_text = arguments.get("resume_text", "")
        j_text = arguments.get("job_text", "")
        resume = parse_resume_bytes("resume.txt", r_text.encode("utf-8"))
        job = parse_job_description("Target Role", j_text)
        chunks = chunk_resume(resume, document_id="doc_res")
        retriever = HybridRetriever(chunks)
        analyzer = EvidenceAnalyzer(retriever)
        matrix = analyzer.analyze_resume_against_job(resume, job, document_id="doc_res")
        matched = [s for s in job.required_skills if s in resume.skills]
        score = score_candidate(resume, job, matched, semantic_score=75.0)

        return {
            "candidate": resume.name,
            "role": job.title,
            "skill_coverage_pct": round(len(matched) / max(len(job.required_skills), 1) * 100, 1),
            "ats_compatibility_score": score.final_score,
            "requirement_evidence": [
                {
                    "requirement": m.requirement,
                    "status": m.status.value,
                    "excerpt": m.supporting_excerpts[0] if m.supporting_excerpts else "None",
                    "notes": m.evaluator_notes,
                }
                for m in matrix
            ]
        }

    elif tool_name == "generate_interview_guide":
        r_text = arguments.get("resume_text", "")
        j_text = arguments.get("job_text", "")
        max_q = arguments.get("max_questions", 5)
        resume = parse_resume_bytes("resume.txt", r_text.encode("utf-8"))
        job = parse_job_description("Target Role", j_text)
        questions = generate_grounded_interview_questions(resume, job, max_questions=max_q)
        return {"questions": questions}

    else:
        raise ValueError(f"Unknown MCP tool '{tool_name}'")


def run_stdio_server():
    """Run JSON-RPC 2.0 stdio server loop for Model Context Protocol."""
    for line in sys.stdin:
        if not line.strip():
            continue
        try:
            req = json.loads(line)
            req_id = req.get("id")
            method = req.get("method")
            params = req.get("params", {})

            if method == "tools/list":
                resp = {"jsonrpc": "2.0", "id": req_id, "result": {"tools": MCP_TOOLS}}
            elif method == "tools/call":
                t_name = params.get("name")
                t_args = params.get("arguments", {})
                res = handle_tool_call(t_name, t_args)
                resp = {
                    "jsonrpc": "2.0",
                    "id": req_id,
                    "result": {"content": [{"type": "text", "text": json.dumps(res, indent=2)}]}
                }
            elif method == "initialize":
                resp = {
                    "jsonrpc": "2.0",
                    "id": req_id,
                    "result": {
                        "protocolVersion": "2024-11-05",
                        "serverInfo": {"name": "TalentVerity-MCP", "version": "2.0.0"},
                        "capabilities": {"tools": {}}
                    }
                }
            else:
                resp = {"jsonrpc": "2.0", "id": req_id, "error": {"code": -32601, "message": f"Method '{method}' not found"}}

            sys.stdout.write(json.dumps(resp) + "\n")
            sys.stdout.flush()
        except Exception as e:
            err_resp = {"jsonrpc": "2.0", "id": None, "error": {"code": -32603, "message": str(e)}}
            sys.stdout.write(json.dumps(err_resp) + "\n")
            sys.stdout.flush()


if __name__ == "__main__":
    run_stdio_server()

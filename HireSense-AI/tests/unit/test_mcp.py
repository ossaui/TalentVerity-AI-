"""Tests for TalentVerity AI Model Context Protocol (MCP) Server."""

import json
from mcp_server.server import MCP_TOOLS, handle_tool_call


def test_mcp_tools_list_schema():
    tool_names = [t["name"] for t in MCP_TOOLS]
    assert "parse_resume" in tool_names
    assert "analyse_job_description" in tool_names
    assert "retrieve_resume_evidence" in tool_names
    assert "analyse_resume_compatibility" in tool_names
    assert "generate_interview_guide" in tool_names


def test_mcp_parse_resume_tool():
    resume_text = (
        "Ambar Gurav\nambar@example.com\n"
        "Skills\nPython, SQL, AWS, FastAPI\n"
        "Experience\n3 years AI Engineer\n"
        "Education\nBachelor of Engineering"
    )
    res = handle_tool_call("parse_resume", {"resume_text": resume_text})
    assert res["name"] == "Ambar Gurav"
    assert "Python" in res["skills"]
    assert "AWS" in res["skills"]


def test_mcp_job_description_tool():
    job_text = "Principal AI Architect. Required: Python, FastAPI, AWS. 5 years experience."
    res = handle_tool_call("analyse_job_description", {"job_text": job_text, "job_title": "AI Lead"})
    assert res["title"] == "AI Lead"
    assert "Python" in res["required_skills"]
    assert "AWS" in res["required_skills"]


def test_mcp_retrieve_evidence_tool():
    resume_text = (
        "Ambar Gurav\nExperience\n"
        "Senior AI Engineer deploying Hybrid RAG pipelines on AWS EKS with FastAPI."
    )
    res = handle_tool_call("retrieve_resume_evidence", {"resume_text": resume_text, "requirement": "AWS EKS", "top_k": 2})
    assert res["requirement"] == "AWS EKS"
    assert len(res["hits"]) > 0
    assert "AWS EKS" in res["hits"][0]["excerpt"]

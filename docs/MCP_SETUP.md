# TalentVerity AI — Model Context Protocol (MCP) Setup

TalentVerity AI includes an official **Model Context Protocol (MCP)** server (`HireSense-AI/mcp_server/server.py`) that exposes factual talent intelligence tools to AI agent runtimes over standard JSON-RPC 2.0 (stdio transport).

---

## 1. Exposed MCP Tools

1. **`parse_resume`**: Parses raw resume text into candidate profile, normalized skills, experience count, and education.
2. **`analyse_job_description`**: Extracts required skills, preferred qualifications, experience requirements, and responsibilities.
3. **`retrieve_resume_evidence`**: Executes hybrid BM25 + dense search over resume chunks, returning verified citations with confidence scores.
4. **`analyse_resume_compatibility`**: Produces a neutral requirement verification matrix and heuristic ATS compatibility indicator.
5. **`generate_interview_guide`**: Formulates technical and architectural interview questions grounded strictly in candidate projects.

---

## 2. Client Configuration

### Claude Desktop (`claude_desktop_config.json`)
```json
{
  "mcpServers": {
    "talentverity": {
      "command": "python",
      "args": ["-m", "mcp_server.server"],
      "cwd": "C:/Users/ambar/Documents/HireSense-AI/HireSense-AI"
    }
  }
}
```

### Cursor / Custom Agents
Run as a background process or stdio subprocess:
```bash
python HireSense-AI/mcp_server/server.py
```
Send standard JSON-RPC `tools/list` or `tools/call` requests over `stdin`.

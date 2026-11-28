# TalentVerity AI — RAG Pipeline Debugging & Grounding Report

**Pipeline**: Domain Chunker -> Sparse BM25 + Dense Vectors -> RRF Fusion (k=60) -> Substring Grounding Check  

---

## 1. Intent-Aware Routing vs Generic Fallbacks

Previously, every user message was forced into the document retrieval pipeline. When no chunks existed, the orchestrator returned a generic fallback message: `"No supporting document evidence found."`

### Implemented Intent Hierarchy

| User Intent | Trigger Example | Pipeline Behaviour | Citations Required? |
| :--- | :--- | :--- | :--- |
| `CONVERSATION` | "Hello", "Good morning" | Generates direct conversational response | No |
| `CAPABILITIES` | "What can this app do?" | Explains verifiable RAG capabilities | No |
| `CONCEPT_EXPLANATION` | "What is RAG?", "Explain BM25" | Technical CS reference explanation with clear disclaimer | No |
| `RESUME_AUDIT` | "Which required skills are missing?" | Verifies resume against job requirements; guides user if inputs missing | Yes |
| `DOCUMENT_QUERY` | "Where does my resume show SQL?" | Retrieves top chunks via Hybrid RRF and extracts exact substrings | Yes |
| `INTERVIEW_PREP` | "Technical interview questions" | Generates targeted questions grounded in project architecture | Yes |

---

## 2. Accurate Execution Stages

The system now emits execution stages that truthfully reflect what ran:
- **General Conversation**: `["Classified user intent as general conversation", "Synthesized conversational response without document retrieval"]`
- **Concept Inquiry**: `["Classified user intent as general technical concept inquiry", "Generated technical reference knowledge without workspace retrieval"]`
- **Document Retrieval**: `["Parsing query requirements", "Executing Hybrid RRF retrieval across N indexed chunks", "Retrieved K relevant chunks via Hybrid RRF", "Assembling grounded context and validating citation offsets", "Synthesizing evidence-grounded response with verified citations"]`
- **Missing Inputs**: `["Evaluated workspace document repository", "Identified missing source documents for requested query"]`

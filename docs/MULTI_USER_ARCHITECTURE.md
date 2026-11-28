# TalentVerity AI — Multi-User & Multi-Tenant Architecture

**Tenancy Model**: Logical Multi-Tenancy with Workspace Boundary Enforcement  

---

## 1. Tenancy Hierarchy

```mermaid
classDiagram
    class User {
        +int id
        +string email
        +string full_name
        +string hashed_password
        +datetime created_at
    }

    class Workspace {
        +string id
        +string name
        +int owner_id
        +bool is_default
    }

    class DocumentRecord {
        +string id
        +string workspace_id
        +int user_id
        +string filename
        +string content_hash
        +string status
    }

    class DocumentChunkRecord {
        +string id
        +string document_id
        +string workspace_id
        +int chunk_index
        +string section_name
        +string text_content
    }

    class ConversationRecord {
        +string id
        +string workspace_id
        +int user_id
        +string title
    }

    class MessageRecord {
        +string id
        +string conversation_id
        +string role
        +string content
    }

    User "1" --> "*" Workspace : owns
    Workspace "1" --> "*" DocumentRecord : contains
    DocumentRecord "1" --> "*" DocumentChunkRecord : chunks
    Workspace "1" --> "*" ConversationRecord : contains
    ConversationRecord "1" --> "*" MessageRecord : messages
```

---

## 2. Strict Isolation Invariants

1. **New Account Clean Slate**:
   - When a user signs up, a fresh workspace (`ws_<uuid>`) is provisioned.
   - All metric counts (documents, chunks, analyses) start at **0**.
   - No developer records, historical resumes, or demo files are copied into new accounts.
2. **Retrieval Isolation**:
   - Document chunk records are strictly queried with `where DocumentChunkRecord.workspace_id == requested_workspace_id`.
   - The Hybrid RRF retriever (`BM25Okapi` + dense vectors) is initialized solely with chunks belonging to the authorized workspace.
   - User A cannot retrieve or cite documents uploaded by User B.
3. **Database Relationships**:
   - Cascading deletes ensure deleting a workspace or document purges all child chunks, embeddings, and conversation histories.

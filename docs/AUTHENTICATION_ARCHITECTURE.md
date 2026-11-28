# TalentVerity AI — Authentication Architecture

**Security Standard**: Multi-Tenant Enterprise JWT with Bcrypt Hashing  

---

## 1. Authentication Flow

```mermaid
sequenceDiagram
    participant User as Client (React Web)
    participant AuthAPI as FastAPI (/api/v2/auth)
    participant DB as Database (User & Workspace)

    User->>AuthAPI: POST /api/v2/auth/signup (full_name, email, password)
    AuthAPI->>AuthAPI: Validate Email & Hash Password (Bcrypt)
    AuthAPI->>DB: Persist User & Provision Default Workspace
    AuthAPI->>AuthAPI: Generate Signed JWT Token (HS256)
    AuthAPI-->>User: 200 OK (access_token, user_profile, workspace)

    User->>AuthAPI: Request with Header: Authorization: Bearer <token>
    AuthAPI->>AuthAPI: Verify Signature & Expiration
    AuthAPI->>DB: Query User & Validate Active Status
    AuthAPI-->>User: Authorized Operation
```

---

## 2. Cryptographic Security Standards

1. **Password Storage**:
   - Algorithmic Primitive: **Bcrypt** with random salt (`bcrypt.gensalt()`).
   - Plaintext passwords and hashes are never logged or returned over API responses.
2. **Session Tokens**:
   - Format: **JSON Web Token (JWT)** signed via HMAC-SHA256 (`HS256`).
   - Standard Claims: `sub` (User ID), `email`, `iat` (Issued At), `exp` (Expiration).
   - Validity Window: 7 days (`168 hours`) with automatic frontend sign-out on expiry.
3. **Session Revocation**:
   - Account deactivation (`is_active = False`) invalidates active sessions upon the next request.
   - Frontend `signout()` clears all tokens and tenant identifiers from browser storage.

---

## 3. Implemented Endpoints

- `POST /api/v2/auth/signup`: Validates credentials, checks email uniqueness, stores hash, provisions private workspace.
- `POST /api/v2/auth/signin`: Verifies password hash against database record, returns signed JWT.
- `GET /api/v2/auth/me`: Returns profile of the authenticated user and their authorized workspaces.
- `POST /api/v2/auth/signout`: Signals session termination.
- `POST /api/v2/auth/forgot-password`: Constant-time generic acknowledgment preventing account enumeration.

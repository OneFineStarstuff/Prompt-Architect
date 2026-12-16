# Prompt Architect: Technical & Governance Architecture

## 1. Executive Summary
Prompt Architect is an enterprise-grade AI prompt management and reporting application. It provides a secure, collaborative environment for prompt engineering, testing, and version control, integrated with advanced AI safety governance features.

## 2. Technical Architecture

### 2.1 Frontend (Client-Side)
*   **Framework:** React 18 with Vite for fast, modern development.
*   **Styling:** Tailwind CSS for responsive, utility-first styling.
*   **Markdown & Code:** `react-markdown` with `remark-gfm` and `react-syntax-highlighter` for rich text and code block rendering.
*   **PDF Export:** `html2pdf.js` for client-side report generation.
*   **State Management:** React Hooks (`useState`, `useMemo`, `useEffect`) combined with a custom `useUndoRedo` hook for robust state history.

### 2.2 Backend & Data Persistence (Serverless)
*   **Database:** Firebase Firestore (NoSQL) for real-time data synchronization, prompt version control, and generation history.
*   **Authentication:** Firebase Authentication (Google OAuth) for secure user login and identity management.
*   **AI Integration:** `@google/genai` SDK for direct, secure communication with Gemini models (Text, Image, TTS).

### 2.3 Data Flow
1.  **User Input:** User creates/edits a prompt template using Handlebars syntax.
2.  **Variable Extraction:** Real-time parsing extracts variables, ignoring logic blocks.
3.  **Execution:** User triggers a run. The prompt is compiled with variables.
4.  **AI Request:** The compiled prompt, along with execution options (model, modality, thinking level), is sent securely to the Gemini API.
5.  **Response Handling:** The AI response (text, image, or audio) is rendered in the UI.
6.  **Audit Logging:** The prompt, variables, and AI response are logged to Firestore as a `GenerationRecord`.

## 3. Governance & AI Safety

### 3.1 Role-Based Access Control (RBAC)
*   **Authentication:** Mandatory Google Sign-In for accessing collaborative features and saving data.
*   **Sharing Permissions:** Granular control over shared templates (`read-only` vs. `edit` access).
*   **Revocation:** Owners can instantly revoke access to shared templates, invalidating the share link.

### 3.2 Prompt Version Control & Audit Logging
*   **Immutable History:** Every execution is logged as a `GenerationRecord` containing the exact prompt version, variable inputs, and the AI's output.
*   **Version Tracking:** Templates maintain a linear history of changes, allowing users to revert to previous, known-safe states.

### 3.3 Model Registry & Operations
*   **Model Selection:** Users can explicitly select the appropriate model for their task (e.g., `gemini-3.1-pro-preview` for complex reasoning, `gemini-3.1-flash-lite-preview` for low latency).
*   **Modality Control:** Strict separation of execution modalities (Text, Image, TTS) ensures predictable outputs.
*   **Thinking Level:** Configurable reasoning depth allows balancing between speed and complex problem-solving accuracy.

### 3.4 Secure API Key Management
*   **Environment Variables:** The `GEMINI_API_KEY` is securely injected via server-side environment variables (`process.env.GEMINI_API_KEY`), preventing exposure to the client browser.

## 4. Operational Best Practices
*   **Iterative Refinement:** The built-in "Enhance Prompt" feature uses AI to suggest improvements based on category and persona, encouraging best practices in prompt design.
*   **Testing Playground:** The Omni-Modal Playground allows safe, isolated testing of prompts before deployment.
*   **Distributed Tracing (Future):** The architecture supports adding correlation IDs to `GenerationRecord` entries to trace prompt executions across agent swarms.

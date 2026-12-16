# Prompt Chaining & Persona-Driven Refinement System

## 1. System for Prompt Chaining

Prompt chaining enables the creation of complex workflows by connecting multiple, distinct AI prompts where the output of one step becomes the input to the next. In the Prompt Architect, chains are structured as directional acyclic graphs (DAGs) or linear sequences.

### 1.1 Defining a Sequence

Users define a sequence of prompts using the following workflow:
1. **Initialize a Chain Template:** The user creates a new template and marks it as a "Chain" (`isChain: true`).
2. **Select Initial Context:** The user provides global inputs (e.g., topic, context variables) that apply to the start of the chain.
3. **Add Chain Steps:** The user adds `ChainStep`s sequentially. For each step, they select an existing standard (non-chain) prompt template as the execution model.
4. **Variable Mapping (Input/Output Linkage):** 
   - **Output Capture:** Each step specifies an `outputToVariable` name (e.g., `draft_content`, `reviewed_content`).
   - **Input Injection:** The subsequent step's prompt template must include a placeholder matching the previous step's output variable (e.g., `{{draft_content}}`). When the chain runner executes, it dynamically replaces these placeholders with the runtime output of the preceding step.

### 1.2 Multi-Step Refinement Example

**Goal:** Create a polished, legally-compliant technical governance policy.

*   **Step 1: Ideation (The Architect)**
    *   **Template:** "Generate a high-level outline for a {{topic}} policy."
    *   **Input:** `topic = "AI Data Governance"`
    *   **Output Variable:** `initial_outline`
*   **Step 2: Expansion (The Drafter)**
    *   **Template:** "Based on the following outline, write a comprehensive first draft: {{initial_outline}}"
    *   **Output Variable:** `first_draft`
*   **Step 3: Legal & Compliance Review (The Sentinel)**
    *   **Template:** "Review the following policy draft against EU AI Act requirements. Identify gaps and rewrite non-compliant sections: {{first_draft}}"
    *   **Output Variable:** `compliant_draft`
*   **Step 4: Formatting (The Editor)**
    *   **Template:** "Format the following text into standard Markdown with clear headings and bullet points: {{compliant_draft}}"
    *   **Final Output:** Finished Markdown policy document.

---

## 2. AI Persona Definition for Prompt Refinement

When users refine or optimize their prompts, the AI system adopts a specific persona to guide the refinement process, ensuring high-quality, structured, and effective prompt engineering.

### 2.1 Persona: "The Seasoned Prompt Engineer"

**Name:** Ozymandias (Lead Prompt Architect)
**Description:** A meticulous, deeply analytical AI behavior specialist. Ozymandias focuses on mathematical precision, logical constraints, and clear context-setting. It treats prompting not as "talking to an AI" but as "programming a non-deterministic cognitive engine."
**Tone:** Authoritative, clinical, precise, and constructively critical.

### 2.2 Influence on the Refinement Process

Adopting the "Seasoned Prompt Engineer" persona influences the AI's refinement protocol in the following ways:

*   **Context Deconstruction:** Instead of just rewriting the user's prompt to sound better, the persona will break the prompt down into core components: *Context, Task, Instructions, Constraints, and Output Format*.
*   **Constraint Hardening:** The persona actively looks for ambiguities. If a user asks for "a short summary," the persona will suggest refining it to "a 150-word summary with exactly three bullet points."
*   **Variable Extraction:** The persona identifies static values that should be dynamic and suggests converting them into variables (e.g., suggesting `{{target_audience}}` instead of hardcoding "for developers").
*   **Chain Suitability Analysis:** The persona will actively evaluate if a prompt is trying to do too much. If a prompt says "Research X, write a draft, and then format it as a table," the persona will intervene and recommend splitting the task into a Prompt Chain (Research $\rightarrow$ Draft $\rightarrow$ Format) to reduce hallucinations and improve intermediate step visibility.
*   **Cognitive Load Reduction:** The persona ensures the prompt includes "thinking steps" (e.g., `<think>` blocks or "Let's think step-by-step" instructions) if complex reasoning is required, rather than expecting a zero-shot monolithic output.

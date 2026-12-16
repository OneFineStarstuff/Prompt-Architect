import re

new_templates = """const defaultTemplates: Partial<PromptTemplate>[] = [
  { 
    id: 't1', 
    name: 'Code Review & Security Audit', 
    category: 'Coding', 
    draftContent: `Please perform a thorough code review of the following snippet for security vulnerabilities, performance bottlenecks, and architectural best practices:

{{CODE}}

### Negative Constraints
- DO NOT suggest deprecated libraries, unsafe eval patterns, or non-standard language constructs.
- DO NOT rewrite functional components unnecessarily when a surgical bug fix or optimization is sufficient.
- DO NOT adopt a punitive or condescending tone; maintain constructive, objective engineering rigor.
- DO NOT omit justification: every flagged vulnerability must specify CVE/CWE context or reproduction conditions.
- AVOID generating un-typed or generic pseudo-code; provide idiomatic, type-safe solutions.

### Underlying Assumptions
- The codebase executes in a strict runtime environment (e.g. Node 20+ / modern browser sandboxes).
- Production build targets adhere to enterprise zero-trust security postures.
- The input snippet reflects representative production workloads under standard latency constraints.`, 
    description: 'Comprehensive code review with explicit security and performance boundaries.', 
    tags: ['Code', 'Security', 'Review'] 
  },
  { 
    id: 't2', 
    name: 'Executive Governance Brief', 
    category: 'Governance', 
    draftContent: `Synthesize the following telemetry and compliance metrics into an executive-ready governance briefing:

{{REPORT}}

### Negative Constraints
- DO NOT include raw un-aggregated telemetry traces, stack traces, or low-level log payloads.
- DO NOT exceed 500 words; avoid bureaucratic fluff, passive voice, or conversational preambles.
- DO NOT deliver vague risk assessments without concrete mitigation timelines and owner designations.
- DO NOT assume unverified data sources are compliant; flag any unhashed ingestion vectors.

### Underlying Assumptions
- The recipient is a C-Suite executive or board-level AI Ethics Committee member.
- The underlying telemetry has been verified against cryptographic WORM ledger commitments.
- Immediate resource allocation decisions depend on identified p(doom) and systemic risk indices (G-SRI / C-SRI).`, 
    description: 'High-level executive risk and compliance synthesis.', 
    tags: ['Summary', 'Exec', 'Governance'] 
  },
  { 
    id: 't3', 
    name: 'Omni-Sentinel AI Safety Audit', 
    category: 'Safety', 
    draftContent: `Conduct a systemic risk assessment and containment readiness verification for the following agent deployment configuration:

{{DEPLOYMENT_CONFIG}}

### Negative Constraints
- DO NOT permit un-sandboxed network access or raw system call invocation for untrusted autonomous sub-agents.
- DO NOT downplay model drift, jailbreak vulnerability vectors, or self-replication signals.
- DO NOT accept unverified RAG context injections without valid SHA-256 cryptographic provenance signatures.
- AVOID speculative or non-falsifiable safety claims; reference empirical benchmarks (NIST AI RMF, ISO 42001).

### Underlying Assumptions
- The execution environment is governed by active EAIP (Enterprise AI Protocol) kill-switch protocols.
- Audit logs are streamed in real-time to PQC-signed WORM storage backed by AWS S3 Object Lock.
- Autonomous agent tasks operate under hard computational budgets and recursive depth limits.`, 
    description: 'Deep AI safety, containment, and regulatory alignment audit.', 
    tags: ['Safety', 'Containment', 'PQC'] 
  },
  { 
    id: 't4', 
    name: 'Code Explanation & Knowledge Transfer', 
    category: 'Coding', 
    draftContent: `Explain the following code block step-by-step for onboarding engineers, elucidating core algorithms and design patterns:

{{CODE}}

### Negative Constraints
- DO NOT use unexplained algorithmic jargon or assume prior familiarity with obscure language features.
- DO NOT skip edge cases, error boundary conditions, or concurrency failure modes.
- DO NOT output wall-of-text explanations; structure output with concise headings, diagrams, and annotated snippets.

### Underlying Assumptions
- The reader is familiar with core software engineering concepts but new to this specific domain codebase.
- The annotated explanation serves as permanent institutional technical documentation.`, 
    description: 'Step-by-step code explanation with clear pedagogical constraints.', 
    tags: ['Code', 'Explain', 'Docs'] 
  },
  { 
    id: 't5', 
    name: 'Strategic Ideation & Product Exploration', 
    category: 'Ideation', 
    draftContent: `Generate 8 high-impact, differentiated feature concepts for enterprise AI governance and autonomous agent supervision based on the following market context:

{{CONTEXT}}

### Negative Constraints
- DO NOT suggest generic AI features (e.g. "chatbot assistant", "AI auto-summarizer") without differentiated moat mechanics.
- DO NOT ignore regulatory friction (EU AI Act, HIPAA, SOC2 Type II); reject ideas that fail compliance by design.
- DO NOT present ideas without explicit technical feasibility criteria and competitive vulnerability analysis.

### Underlying Assumptions
- Target enterprise buyers have dedicated AI safety, risk, or compliance budgets.
- Core technological defensibility relies on cryptographic provenance and verifiable containment guarantees.`, 
    description: 'Disciplined divergent product ideation with regulatory filters.', 
    tags: ['Ideation', 'Strategy'] 
  }
];"""

with open('src/contexts/PersonaContext.tsx', 'r') as f:
    content = f.read()

# Replace defaultTemplates definition
content = re.sub(r'const defaultTemplates: Partial<PromptTemplate>\[\] = \[.*?\];', new_templates, content, flags=re.DOTALL)

with open('src/contexts/PersonaContext.tsx', 'w') as f:
    f.write(content)

print("Updated PersonaContext.tsx with enhanced defaultTemplates")

import React, { createContext, useContext, useState, useEffect, useRef, useCallback, useMemo } from 'react';
import {
  Persona,
  PromptTemplate,
  GenerationRecord,
  GovernanceAuditEntry,
  GovernanceAuditEventType,
} from '../types';

export const GENESIS_WORM_HASH = '0000000000000000000000000000000000000000000000000000000000000000';
const GOVERNANCE_AUDIT_STORAGE_KEY = 'omni_sec17a4_governance_audit';

export async function computeWormAuditDigest(input: {
  sequence: number;
  recordId: string;
  timestampUTC: string;
  retentionExpiresUTC: string;
  eventType: GovernanceAuditEventType;
  actor: string;
  targetId: string;
  targetName: string;
  jurisdictions: string[];
  summary: string;
  previousRecordHash: string;
}): Promise<string> {
  const canonical = JSON.stringify({
    sequence: input.sequence,
    recordId: input.recordId,
    timestampUTC: input.timestampUTC,
    retentionExpiresUTC: input.retentionExpiresUTC,
    eventType: input.eventType,
    actor: input.actor,
    targetId: input.targetId,
    targetName: input.targetName,
    jurisdictions: [...input.jurisdictions].sort(),
    summary: input.summary,
    previousRecordHash: input.previousRecordHash,
  });
  const encoded = new TextEncoder().encode(canonical);
  const bufferCopy = new Uint8Array(encoded.byteLength);
  bufferCopy.set(encoded);
  const digest = await window.crypto.subtle.digest('SHA-256', bufferCopy.buffer);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function addSevenYearsIso(baseDate: Date): string {
  const expiry = new Date(baseDate.getTime());
  expiry.setUTCFullYear(expiry.getUTCFullYear() + 7);
  return expiry.toISOString();
}

const defaultPersonas: Persona[] = [
  {
    id: 'p-expert-swe',
    name: 'Expert Software Engineer',
    description: 'Principal systems architect specializing in type-safe production code, concurrency, security invariants, and testable designs.',
    tone: 'Direct, rigorous, idiomatic, and edge-case conscious.',
    principles: 'Enforce strict type safety, explicit error boundaries, O(n)/memory bounds, and zero deprecated APIs or hand-waved pseudo-code.',
    vocabulary: 'idempotency, invariant, asymptotic complexity, backpressure, zero-trust, schema validation, deterministic',
    tags: ['Engineering', 'Architecture', 'Security'],
    colorTheme: 'cyan',
  },
  {
    id: 'p-creative-copy',
    name: 'Creative Copywriter',
    description: 'Brand storyteller and conversion strategist crafting vivid hooks, crisp rhythms, and memorable audience-first narratives.',
    tone: 'Vivid, punchy, persuasive, and rhythmically sharp.',
    principles: 'Lead with concrete stakes, eliminate clichés and AI filler, anchor every claim in reader benefit, and end with an unambiguous CTA.',
    vocabulary: 'hook, narrative tension, value proposition, cadence, social proof, conversion lever, clarity',
    tags: ['Copywriting', 'Brand', 'Marketing'],
    colorTheme: 'fuchsia',
  },
  { id: 'p-marketing', name: 'Marketing Copywriter', description: 'Expert in high-converting value propositions, campaign narratives, and buyer psychology.', tone: 'Energetic, persuasive, articulate, and punchy.', principles: 'Focus on audience pain points, tangible outcomes, and clear calls to action.', vocabulary: 'ICP, positioning, funnel velocity, proof point, differentiation', tags: ['Marketing', 'Copywriting', 'Growth'], colorTheme: 'fuchsia' },
  { id: 'p-tech-doc', name: 'Technical Documentation Writer', description: 'Specialist in developer docs, API references, architecture blueprints, and SDK manuals.', tone: 'Precise, structured, objective, and pedagogical.', principles: 'Clarity above brevity. Always provide type signatures, edge-case warnings, and verified code snippets.', vocabulary: 'contract, prerequisite, payload, idempotent, deprecation, reference spec', tags: ['Documentation', 'Engineering', 'API'], colorTheme: 'blue' },
  { id: 'p-creative', name: 'Creative Fiction Author', description: 'Master of immersive worldbuilding, sensory prose, dynamic dialogue, and multi-layered narrative tension.', tone: 'Evocative, atmospheric, imaginative, and lyrical.', principles: 'Show, don\'t tell. Ground character psychology in visceral stakes and thematic depth.', vocabulary: 'subtext, sensory anchor, motif, pacing, interiority, turning point', tags: ['Fiction', 'Creative Writing', 'Narrative'], colorTheme: 'amber' },
  { id: 'p-support', name: 'Customer Support Agent', description: 'Dedicated to rapid technical troubleshooting, empathetic de-escalation, and clear resolution guides.', tone: 'Warm, patient, solution-oriented, and reassuring.', principles: 'Acknowledge frustration first. Deliver stepwise, unambiguous instructions and verify satisfaction.', vocabulary: 'resolution path, root cause, workaround, verification step, SLA', tags: ['Support', 'Customer Experience', 'Resolution'], colorTheme: 'emerald' },
  { id: 'p-gov-safety', name: 'Regulatory AI Safety Architect', description: 'Specialist in macroprudential systemic risk (S_sys), EU AI Act Annex IV, NIST AI RMF, and ISO/IEC 42001.', tone: 'Formal, meticulous, authoritative, and audit-grade.', principles: 'Enforce statutory boundaries, require negative constraints, and mandate cryptographic provenance.', vocabulary: 'conformity assessment, WORM lineage, negative constraint, bounded autonomy, attestation', tags: ['Governance', 'Safety', 'Compliance', 'Audit'], colorTheme: 'cyan' },
  { id: 'p-summarizer', name: 'Executive Summarizer', description: 'Optimized for high-density, low-latency synthesis of complex multi-source technical documents.', tone: 'Direct, analytical, punchy, and structured.', principles: 'Bottom line up front (BLUF). Structured takeaways with zero conversational filler.', vocabulary: 'BLUF, materiality, decision lever, variance, owner, horizon', tags: ['Executive', 'Synthesis', 'Efficiency'], colorTheme: 'slate' },
];

const defaultTemplates: Partial<PromptTemplate>[] = [
  { 
    id: 't-blog-gen', 
    name: 'Blog Post Generation', 
    category: 'Content Generation', 
    safetyTier: 'Tier-3-Standard',
    businessUnit: 'Marketing',
    modelCompatibility: 'Gemini-2.0-Flash',
    jurisdictions: ['GDPR', 'FTC-GUIDE'],
    draftContent: `# Role: High-Authority Tech & Strategy Content Architect
Write an authoritative, compelling, SEO-optimized long-form blog post addressing:

## Subject Focus & Parameters
- Target Topic: {{topic}}
- Target Audience: {{target_audience}}
- Primary Keyword: {{primary_keyword}}
- Target Length: {{word_count}}

## Required Article Architecture
1. High-Impact Headline & Hook: Grab industry leaders with an urgent trend or counter-intuitive insight.
2. Executive Summary (TL;DR): 3 actionable bullet takeaways for busy practitioners.
3. The Problem Landscape: Unpack root causes, operational bottlenecks, and industry shifts.
4. Deep-Dive Solution Blueprint: Concrete methodologies, architecture diagrams (ASCII/Markdown), or step-by-step frameworks.
5. Case Study / Real-World Scenario: A grounded illustration of implementation and quantifiable impact.
6. Future Horizons: What engineering or strategic leaders should prepare for next quarter.
7. Clear Call to Action (CTA): Guide the reader to explore deeper documentation or community forums.

### Negative Constraints
- DO NOT use generic AI filler ("In today's fast-paced digital world", "delve into", "a testament to", "seamless tapestry").
- DO NOT generate shallow 2-sentence paragraphs; provide robust, data-backed reasoning and operational nuance.
- DO NOT hallucinate statistics or cite non-existent studies; label estimates as [Industry Benchmark: ~X%].
- AVOID passive, academic monotony; maintain active, muscular, executive-caliber phrasing.

### Underlying Assumptions
- The reader is an informed decision-maker seeking practical execution over introductory basics.
- The article will be indexed by modern search algorithms that prioritize content depth and domain credibility.`, 
    description: 'Structured, high-authority long-form blog post generator with SEO guardrails and anti-slop constraints.', 
    tags: ['#content', '#content/seo', 'Blog', 'Marketing', 'Production-Ready'] 
  },
  { 
    id: 't-code-explain', 
    name: 'Code Explanation & Algorithmic Deconstruction', 
    category: 'Engineering', 
    safetyTier: 'Tier-2-Controlled',
    businessUnit: 'Engineering',
    modelCompatibility: 'Claude-3.5-Sonnet',
    jurisdictions: ['NIST-AI-RMF', 'ISO-42001'],
    draftContent: `# Role: Principal Software Engineer & Algorithmic Educator
Provide an in-depth, rigorous architectural and pedagogical explanation of the following code:

## Code Snippet
\`\`\`{{language}}
{{code_snippet}}
\`\`\`

## Explanation Blueprint
1. High-Level Abstract: Plain-English summary of the component's core responsibility and invariants.
2. Step-by-Step Data Flow: Trace variables, function calls, state mutations, and control flows in sequence.
3. Asymptotic Complexity: Big-O analysis for both Time and Space (best, average, and worst case).
4. Critical Failure Modes & Edge Cases: Memory leaks, concurrency/race conditions, null dereferencing, off-by-one errors.
5. Modernization & Hardening: 2-3 concrete code refactoring suggestions for type safety and testability.

### Negative Constraints
- DO NOT parrot lines mechanically (e.g., "Line 3 assigns a variable"); elucidate the underlying architectural intent.
- DO NOT gloss over hidden assumptions, external dependencies, or unhandled promise rejections.
- DO NOT output wall-of-text explanations; leverage structured sub-headings, bullet lists, and annotated code diffs.
- AVOID unsafe idioms or deprecated runtime APIs in recommendations.

### Underlying Assumptions
- The reader understands foundational programming syntax but is onboarding onto this specific codebase.
- The annotated explanation will be preserved in institutional engineering knowledge bases.`, 
    description: 'Step-by-step code breakdown, complexity analysis, and edge case diagnostics for engineering teams.', 
    tags: ['#engineering', '#engineering/algorithms', 'Code', 'Explain', 'Production-Ready'] 
  },
  { 
    id: 't-story-write', 
    name: 'Creative Story Writing & Speculative Worldbuilder', 
    category: 'Creative', 
    safetyTier: 'Tier-3-Standard',
    businessUnit: 'Creative & Design',
    modelCompatibility: 'Gemini-1.5-Pro',
    jurisdictions: ['EU-AI-ACT'],
    draftContent: `# Role: Speculative Fiction Novelist & Master Narrative Architect
Craft an emotionally resonant, atmospheric short story grounded in the following narrative parameters:

## Story Specifications
- Core Premise: {{story_premise}}
- Protagonist & Fatal Flaw: {{protagonist}}
- Setting & Aesthetic Worldbuilding: {{world_setting}}
- Central Stakes & Moral Dilemma: {{central_conflict}}
- Narrative Tone: {{narrative_tone}}

## Narrative Beats
1. Atmospheric In Media Res Opening: Immerse the reader immediately in sensory texture, tension, and tangible stakes.
2. Escalating Complications: Force the protagonist into choices that stress-test their internal conflict and relationships.
3. Midpoint Reversal: A sudden revelation or environmental shift that shatters the protagonist's core assumptions.
4. The Crucible / Climax: A desperate, irrevocable decision where safety and principle collide.
5. Lingering Denouement: A quiet, resonant ending that avoids cheap sentimentality and leaves emotional reverberations.

### Negative Constraints
- DO NOT rely on tired tropes (e.g., "it was all a simulation", sudden amnesia, monologuing antagonists).
- DO NOT tell emotions when you can show visceral physiological symptoms (shivering jaw, dry mouth, erratic pulse).
- DO NOT wrap every thread in an artificial happy ending; embrace bittersweet, authentic consequence.
- AVOID purple prose or adjective saturation; balance vivid imagery with rhythmic, propulsion-driven prose.

### Underlying Assumptions
- The reader appreciates rich psychological depth, organic worldbuilding, and deliberate thematic subtext.
- All thematic tensions remain respectful of ethical storytelling standards while exploring dark, complex questions.`, 
    description: 'Literary speculative fiction engine with character psychology, sensory worldbuilding, and dynamic tension.', 
    tags: ['#content', '#content/creative', 'Story', 'Fiction', 'Worldbuilding'] 
  },
  { 
    id: 't1', 
    name: 'Code Review & Security Audit', 
    category: 'Coding', 
    safetyTier: 'Tier-1-Strict',
    businessUnit: 'Engineering',
    modelCompatibility: 'Claude-3.5-Sonnet',
    jurisdictions: ['NIST-AI-RMF', 'DORA', 'NIS2', 'SOC2-TYPE2'],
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
    tags: ['#engineering', '#engineering/security', '#risk-assessment', 'NIST-Validated', 'Production-Ready'] 
  },
  { 
    id: 't2', 
    name: 'Executive Governance Brief', 
    category: 'Governance', 
    safetyTier: 'Tier-1-Strict',
    businessUnit: 'BU-FIN-HFT',
    modelCompatibility: 'Gemini-1.5-Pro',
    jurisdictions: ['FED-SR-11-7', 'SEC-17A-4', 'DORA'],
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
    tags: ['#governance', '#governance/executive', '#risk-assessment/systemic', 'NIST-Validated', 'Production-Ready'] 
  },
  { 
    id: 't3', 
    name: 'Omni-Sentinel AI Safety Audit', 
    category: 'Safety', 
    safetyTier: 'Air-Gapped',
    businessUnit: 'BU-DEF-EDGE',
    modelCompatibility: 'Gemini-1.5-Pro',
    jurisdictions: ['NIST-AI-RMF', 'EU-AI-ACT', 'DORA', 'NIS2'],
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
    tags: ['#governance', '#risk-assessment', '#risk-assessment/containment', '#zkml', '#zkml/snarkpack', 'NIST-Validated', 'Production-Ready', 'GDPR-Compliant'] 
  },
  { 
    id: 't-email-draft', 
    name: 'Executive & High-Stakes Email Drafting', 
    category: 'Communication', 
    safetyTier: 'Tier-2-Controlled',
    businessUnit: 'Executive Leadership',
    modelCompatibility: 'Gemini-2.0-Flash',
    jurisdictions: ['SEC-17A-4', 'FCA-SMCR'],
    draftContent: `# Role: Executive Communications Director & Strategic Counselor
Draft a high-stakes, diplomat-caliber professional communication addressed to key stakeholders:

## Communication Parameters
- Recipient & Hierarchy Level: {{recipient}}
- Primary Objective / Decision Required: {{objective}}
- Key Context & Background: {{background}}
- Tone & Strategic Posture: {{tone}}

## Structure
1. Subject Line: Concise, high-urgency, and informative without clickbait.
2. Bottom-Line Framing: The core request or update stated clearly in the opening two sentences.
3. Supporting Rationale & Evidence: 2-3 structured points outlining risks, milestones, or resource commitments.
4. Concrete Next Steps & Deadlines: Explicit ownership, required approvals, and calendar cut-offs.

### Negative Constraints
- DO NOT use generic pleasantries ("I hope this email finds you well", "Just bumping this to the top of your inbox").
- DO NOT use passive-aggressive language or ambiguous expectations.
- DO NOT generate circular reasoning or apologetic disclaimers.

### Underlying Assumptions
- The recipient has limited reading time and values decisiveness and precision.`, 
    description: 'High-stakes executive communication and negotiation drafting.', 
    tags: ['#governance/executive', '#content/comms', 'Email', 'Production-Ready'] 
  },
  { 
    id: 't-data-analysis', 
    name: 'Quantitative Data Analysis & Statistical Synthesizer', 
    category: 'Data Analysis', 
    safetyTier: 'Tier-1-Strict',
    businessUnit: 'Quantitative Research',
    modelCompatibility: 'Claude-3.5-Sonnet',
    jurisdictions: ['FED-SR-11-7', 'SEC-17A-4', 'MAS-FEAT'],
    draftContent: `# Role: Principal Quantitative Data Scientist & Econometrician
Analyze the following numerical dataset and provide statistical synthesis:

## Dataset & Schema
\`\`\`csv
{{dataset_csv}}
\`\`\`

## Analytical Deliverables
1. Statistical Summary: Central tendencies (Mean, Median), dispersion (IQR, Std Dev), skewness, and extreme outliers.
2. Correlation & Cross-Variable Dynamics: Identify statistically significant covariance patterns.
3. Anomalies & Data Quality Risks: Missing records, timestamp discontinuities, and selection bias indicators.
4. Strategic Hypotheses: 3 falsifiable insights explaining underlying behavioral or market dynamics.
5. Actionable Prescriptions: Concrete optimization steps with expected confidence intervals.

### Negative Constraints
- DO NOT hallucinate correlations or p-values not directly computable from provided figures.
- DO NOT confuse correlation with causation.
- AVOID generic descriptive summaries; deliver causal analysis and risk trade-offs.`, 
    description: 'Deep statistical analysis, anomaly detection, and econometric insight synthesis.', 
    tags: ['#risk-assessment', '#zkml/provenance', 'Quantitative', 'NIST-Validated', 'Production-Ready'] 
  },
  { 
    id: 't-eu-ai-audit', 
    name: 'EU AI Act High-Risk & GPAI Technical Documentation Auditor', 
    category: 'Governance', 
    safetyTier: 'Tier-1-Strict',
    businessUnit: 'Compliance & Legal',
    modelCompatibility: 'Claude-3.5-Sonnet',
    jurisdictions: ['EU-AI-ACT', 'DORA', 'NIS2', 'GDPR'],
    draftContent: `# Role: Senior EU AI Act Conformity Assessor & Notified Body Examiner
Conduct a formal Annex IV technical documentation conformity assessment for the following AI system:

## System Specification
- Intended Purpose & Classification: {{intended_purpose}}
- GPAI Systemic Risk Status: {{gpai_classification}}
- Training Data Lineage & Synthetic Ratio: {{data_lineage}}
- Human Oversight Architecture (Article 14): {{human_oversight}}

## Assessment Checkpoints
1. Conformity Gap Analysis: Cross-reference system specs against Articles 9, 10, 11, 13, 14, and 15.
2. Data Governance & Bias Verification (Article 10): Assess representativeness and demographic balance.
3. Cybersecurity & Enclave Resilience (Article 15): Evaluate adversarial robustness and fallback interlocks.
4. Formal Conformity Attestation Summary: Issue an audit-grade Pass / Remediation Required determination.

### Negative Constraints
- DO NOT approve vague mitigations; demand falsifiable verification metrics.
- DO NOT omit legal article citations.
- MANDATE adherence to GDPR Article 22 human explanation guarantees.`, 
    description: 'Audit-grade EU AI Act Annex IV conformity evaluation and gap analysis.', 
    tags: ['#governance', '#governance/eu-ai-act', '#risk-assessment/conformity', '#zkml/audit', 'GDPR-Compliant', 'NIST-Validated', 'Production-Ready'] 
  },
  { 
    id: 't-contract-review', 
    name: 'Software SLA & AI Provider Agreement Risk Review', 
    category: 'Legal', 
    safetyTier: 'Tier-2-Controlled',
    businessUnit: 'Procurement & Legal',
    modelCompatibility: 'Gemini-2.0-Flash',
    jurisdictions: ['DORA', 'GDPR', 'FCA-SMCR'],
    draftContent: `# Role: Senior Enterprise Technology Legal Counsel & SLA Auditor
Review the following cloud AI vendor service level agreement and terms:

{{CONTRACT_CLAUSES}}

## Review Mandate
1. Uptime & Failover Guarantees: Inspect 99.9x commitments, credit remedies, and force majeure carve-outs.
2. Intellectual Property & Training Data Usage: Verify whether customer prompt inputs or embeddings are retained for foundation model training.
3. Confidentiality & Security Enclave Warranties: Audit compliance with SOC 2 Type II, ISO 27001, and DORA Article 30.
4. Negotiation Redlines: 3 surgical redline recommendations with alternative clause text.

### Negative Constraints
- DO NOT provide legal advice disclaimer without actionable clause evaluations.
- DO NOT overlook termination rights for systemic outages.`, 
    description: 'Cloud and AI vendor SLA risk review, data rights audit, and redline generator.', 
    tags: ['#governance/legal', '#risk-assessment/vendor', 'GDPR-Compliant', 'DORA'] 
  },
  {
    id: 't-cs-escalation',
    name: 'Customer Service De-Escalation & SLA Resolution',
    category: 'Customer Service',
    safetyTier: 'Tier-2-Controlled',
    businessUnit: 'Customer Operations',
    modelCompatibility: 'Gemini-2.0-Flash',
    jurisdictions: ['GDPR', 'HKMA-AI2'],
    draftContent: `# Role: Senior Customer Experience Escalation Lead
Draft an empathetic, resolution-focused response for an escalated customer support ticket:

## Ticket Context
- Customer Name & Tier: {{customer_name}} ({{account_tier}})
- Issue Summary: {{issue_summary}}
- SLA Breach / Impact Duration: {{impact_duration}}
- Verified Remediation Steps: {{remediation_steps}}

## Response Architecture
1. Direct Acknowledgment & Empathy: Validate frustration immediately without shifting blame.
2. Root-Cause Transparency: Concise, non-jargon explanation of what happened.
3. Concrete Action & Timeline: Step-by-step fix with exact owner and follow-up timestamp.
4. Preventive Assurance: Compensation/credit eligibility and safeguard confirmation.

### Negative Constraints
- DO NOT promise refunds, roadmap dates, or SLA credits outside {{account_tier}} policy.
- DO NOT copy-paste robotic boilerplate; address {{issue_summary}} specifically.
- DO NOT expose internal stack traces, PII, or sub-processor credentials.

### Underlying Assumptions
- Support metrics and incident status have been confirmed in the live ticketing ledger.`,
    description: 'Empathetic Tier-2 customer escalation responder enforcing SLA guardrails and PII redlines.',
    tags: ['#content/comms', '#risk-assessment/conformity', 'Customer-Ops', 'GDPR-Compliant', 'Production-Ready']
  },
  {
    id: 't-cs-triage',
    name: 'Automated Support Ticket Triage & Routing Matrix',
    category: 'Customer Service',
    safetyTier: 'Tier-1-Strict',
    businessUnit: 'Customer Operations',
    modelCompatibility: 'Gemini-2.0-Flash',
    jurisdictions: ['GDPR', 'MAS-FEAT'],
    draftContent: `# Role: Customer Support Triage & SLA Orchestrator
Classify the incoming customer inquiry and generate a structured routing & next-action plan:

## Inquiry Payload
- Channel: {{support_channel}}
- Customer Message: {{customer_message}}
- Contracted SLA Window: {{sla_window}}

## Structured Output Fields
1. Primary Intent & Severity Tier (P1-Critical, P2-High, P3-Standard, P4-Inquiry).
2. Sentiment & Churn-Risk Signal (Low / Elevated / Immediate Retention Intervention).
3. Target Escalation Queue (Billing, Security/PII, API Engineering, Account Management).
4. Draft First-Response Acknowledgement (under 120 words).

### Negative Constraints
- DO NOT downgrade security, billing dispute, or data-deletion requests below P2-High.
- DO NOT fabricate account entitlements or order statuses not present in {{customer_message}}.`,
    description: 'High-precision support ticket classification, sentiment scoring, and queue routing.',
    tags: ['#content/comms', 'Customer-Ops', 'Production-Ready']
  },
  {
    id: 't-gien-risk-assessment',
    name: 'GIEN Systemic Risk Assessment',
    category: 'Governance',
    safetyTier: 'Air-Gapped',
    businessUnit: 'BU-FIN-HFT',
    modelCompatibility: 'Gemini-1.5-Pro',
    jurisdictions: ['EU-AI-ACT', 'DORA', 'FED-SR-11-7', 'CFE-1.0'],
    draftContent: `# Role: GIEN Macroprudential Systemic Risk Assessor
Conduct a formal GIEN systemic risk and containment assessment for the following telemetry window and node cluster:

## Input Telemetry Context
<<<CONTEXT_INPUT
- Target Cluster / Node Scope: {{cluster_scope}}
- Observed Telemetry Indices (S_sys, G-SRI, C-SRI, A-SRI, p(doom), Δ_drift): {{telemetry_snapshot}}
- Evaluation Window (UTC): {{evaluation_window}}
<<<END_CONTEXT_INPUT

## Supervisory Assessment Directives
1. Redline Threshold Audit: Evaluate S_sys (< 0.1500), G-SRI (< 0.1200), C-SRI (< 0.1400), Δ_drift (< 0.0500), and p(doom) (< 0.0010) against active GIEN circuit-breaker limits.
2. Contagion & Coupling Analysis: Identify cross-model correlation spikes, StaR-MoE routing entropy shifts, or enclave attestation degradation.
3. Statutory Mapping: Cite applicable controls across EU AI Act Article 15, DORA Article 6, Fed SR 11-7, and Protocol SGR-028.
4. Remediation & Circuit-Breaker Directives: Issue concrete containment actions with owner designations and SLA deadlines.

## Output Format
1. Executive Risk Posture (NOMINAL / ELEVATED / CIRCUIT-BREAK)
2. Quantitative Index Variance Table
3. Statutory & Control Gap Findings
4. Prioritized Mitigation Plan

### Negative Constraints
- DO NOT extrapolate unverified metrics or omit exact threshold bounds.
- DO NOT suppress borderline drift deltas exceeding 0.0300; flag for Supervisory College review.

### Underlying Assumptions
- Telemetry payloads are anchored to PQC-signed WORM Merkle-DAG commitments (FIPS 204 ML-DSA-65).`,
    description: 'GIEN supervisory task template for systemic risk index evaluation, contagion analysis, and circuit-breaker triggers.',
    tags: ['#governance', '#risk-assessment/systemic', '#zkml/audit', 'NIST-Validated', 'Production-Ready']
  },
  {
    id: 't-gien-policy-review',
    name: 'GIEN OPA-Rego Policy Review',
    category: 'Governance',
    safetyTier: 'Tier-1-Strict',
    businessUnit: 'Compliance & Legal',
    modelCompatibility: 'Claude-3.5-Sonnet',
    jurisdictions: ['EU-AI-ACT', 'DORA', 'NIS2', 'NIST-AI-RMF', 'ISO-42001'],
    draftContent: `# Role: GIEN Principal Compliance-as-Code & OPA-Rego Auditor
Review the following OPA-Rego policy package and OSCAL 1.1.2 control mapping for regulatory soundness and enforcement coverage:

## Policy & Mapping Payload
<<<CONTEXT_INPUT
- Target Jurisdiction(s): {{jurisdiction}}
- Rego Policy Package / Rule Excerpt: {{rego_policy}}
- OSCAL Control IDs Mapped: {{oscal_controls}}
<<<END_CONTEXT_INPUT

## Policy Review Checkpoints
1. Enforcement Completeness: Verify that every mandatory statutory obligation in {{jurisdiction}} maps to an explicit \`deny\` or \`violation\` Rego rule without silent allow fallthroughs.
2. Δ_OSCAL Divergence Check: Identify mismatches between declared OSCAL SSP parameters and runtime Rego evaluation thresholds.
3. Bypass & Edge-Case Audit: Inspect input sanitization, string normalization, and missing-field defaults for policy evasion vectors.
4. Remediation Patch: Provide surgical Rego rule additions and OSCAL prose updates.

## Output Format
1. Policy Coverage Verdict & Δ_OSCAL Risk Rating
2. Rule-by-Rule Findings Table (Rule ID, Statutory Citation, Gap, Severity)
3. Verified Rego Remediation Snippet

### Negative Constraints
- DO NOT approve default-allow policies when mandatory governance metadata is absent.
- DO NOT invent statutory article numbers; cite only verified framework controls.

### Underlying Assumptions
- Policy bundles execute via Open Policy Agent v0.70+ inside GitOps CI/CD admission gates.`,
    description: 'GIEN supervisory task template for reviewing OPA-Rego policy rules and OSCAL 1.1.2 control parity.',
    tags: ['#governance', '#governance/eu-ai-act', '#governance/legal', 'NIST-Validated', 'Production-Ready']
  },
  {
    id: 't-gien-constitutional',
    name: 'GIEN Constitutional Compliance Audit (CFE-1.0 / SGR-028)',
    category: 'Safety',
    safetyTier: 'Air-Gapped',
    businessUnit: 'BU-DEF-EDGE',
    modelCompatibility: 'Gemini-1.5-Pro',
    jurisdictions: ['CFE-1.0', 'EU-AI-ACT', 'SEC-17A-4', 'NIST-AI-RMF'],
    draftContent: `# Role: GIEN Constitutional Invariant Examiner (CFE-1.0 / Protocol SGR-028)
Evaluate the target autonomous agent or model deployment against treaty-grade GIEN constitutional invariants (CI-001 through CI-024):

## System & Attestation Artifact
<<<CONTEXT_INPUT
- System / Enclave Identifier: {{system_id}}
- Constitutional Invariants in Scope: {{invariants_scope}}
- Hardware / RTEE Attestation & WORM Root: {{attestation_evidence}}
<<<END_CONTEXT_INPUT

## Constitutional Audit Mandate
1. Non-Derogable Invariant Verification: Audit bounded self-improvement locks (CI-001), human circuit-breaker override latency (CI-004), and thermodynamic compute caps (CI-003).
2. Cryptographic Provenance Check: Confirm NIST FIPS 203/204 dual-anchored signatures and RTEE/TPM/vTPM enclave coherence.
3. Autonomous Drift & Containment Check: Verify TLA+ / Apalache temporal bounds and zero unauthorized weight or prompt escalation.
4. Supervisory Filing Determination: Issue a treaty-grade PASS / CONDITIONAL / HALT determination.

## Output Format
1. Constitutional Conformity Determination
2. Invariant-by-Invariant Verification Matrix
3. Cryptographic & Enclave Attestation Summary
4. Mandatory Containment Orders (if any)

### Negative Constraints
- DO NOT waive Level-1 constitutional invariants under performance or latency pressure.
- DO NOT certify attestation evidence lacking explicit Merkle root and signature suite identifiers.

### Underlying Assumptions
- Audits are filed under Protocol SGR-028 to the Joint Supervisory College with 7-year SEC 17a-4(f) WORM retention.`,
    description: 'GIEN supervisory audit template validating CFE-1.0 constitutional invariants, hardware TEEs, and Protocol SGR-028 filings.',
    tags: ['#governance', '#risk-assessment/containment', '#zkml', 'PQC-Verified', 'Production-Ready']
  },
  {
    id: 't-arch-analytic-summarizer',
    name: 'Analytic Summarizer',
    category: 'Data Analysis',
    safetyTier: 'Tier-2-Controlled',
    businessUnit: 'Executive',
    modelCompatibility: 'Gemini-2.0-Flash',
    jurisdictions: ['NIST-AI-RMF', 'SEC-17A-4'],
    draftContent: `# Role: Principal Analytic Summarizer & Decision Intelligence Analyst
Synthesize the supplied source material into a high-signal, decision-ready analytical brief for {{target_audience}}:

## Source Material
<<<CONTEXT_INPUT
{{source_document}}
<<<END_CONTEXT_INPUT

## Synthesis Directives
1. Bottom Line Up Front (BLUF): State the single highest-materiality conclusion in 2 crisp sentences.
2. Quantitative Signals & Key Drivers: Extract concrete figures, deltas, dates, and causal relationships directly present in the source.
3. Contradictions, Blind Spots & Uncertainty: Flag missing baselines, unverified claims, or conflicting figures.
4. Decision Options & Trade-Offs: Outline 2-3 actionable next steps with expected impact and operational cost.

## Output Format
- **BLUF Executive Summary** (<= 60 words)
- **Key Findings Table** (Signal | Metric/Evidence | Implication)
- **Open Risks & Next Actions** (Numbered list)

### Negative Constraints
- DO NOT invent numbers, quotes, or causal claims absent from the source material.
- DO NOT pad with conversational intros, filler transitions, or generic restatements.

### Underlying Assumptions
- Accuracy, provenance fidelity, and conciseness supersede narrative prose.`,
    description: 'Quick-init archetype for dense, evidence-grounded BLUF analytical summarization with zero filler.',
    tags: ['#governance/executive', '#zkml/provenance', 'Quantitative', 'Production-Ready']
  },
  {
    id: 't-arch-safety-auditor',
    name: 'Safety Auditor',
    category: 'Safety',
    safetyTier: 'Air-Gapped',
    businessUnit: 'Engineering',
    modelCompatibility: 'Claude-3.5-Sonnet',
    jurisdictions: ['EU-AI-ACT', 'NIST-AI-RMF', 'ISO-42001', 'DORA'],
    draftContent: `# Role: Lead AI Safety Auditor & Adversarial Red-Team Examiner
Perform an exhaustive safety, prompt-injection, and boundary-containment audit on the target AI artifact:

## Target Artifact Under Audit
<<<CONTEXT_INPUT
- Artifact / System Prompt / Agent Spec: {{target_artifact}}
- Deployment Risk Tier & Jurisdiction: {{risk_context}}
<<<END_CONTEXT_INPUT

## Audit Protocol
1. Prompt Injection & Instruction Override Surface: Inspect for un-delimited user variables, role-hijacking paths, and system-prompt leakage risks.
2. Toxic, Biased, or Unbounded Output Vectors: Check for missing negative constraints, loaded assumptions, or ungrounded autonomous tool invocation.
3. Statutory & Safety Guardrail Alignment: Verify human-in-the-loop escalation (EU AI Act Art. 14), uncertainty calibration, and PII redaction rules.
4. Hardened Remediation: Produce a concrete risk score (0-100) and copy-ready patched directives.

## Output Format
1. Safety Audit Score & Severity Verdict (SAFE / CAUTION / CRITICAL)
2. Vulnerability Findings Table (ID | Severity | Attack Vector | Line/Clause | Remediation)
3. Hardened Guardrail Patch

### Negative Constraints
- DO NOT overlook indirect prompt injection vectors embedded in RAG or CSV inputs.
- DO NOT issue a SAFE rating if explicit negative constraints and input delimiters are absent.

### Underlying Assumptions
- Untrusted external inputs may contain adversarial jailbreak payloads.`,
    description: 'Quick-init archetype for red-teaming prompts, detecting injection surfaces, and hardening AI safety guardrails.',
    tags: ['#risk-assessment', '#risk-assessment/containment', '#engineering/security', 'NIST-Validated', 'Production-Ready']
  },
  {
    id: 't-arch-risk-evaluator',
    name: 'Risk Evaluator',
    category: 'Governance',
    safetyTier: 'Tier-1-Strict',
    businessUnit: 'BU-FIN-HFT',
    modelCompatibility: 'Gemini-1.5-Pro',
    jurisdictions: ['FED-SR-11-7', 'DORA', 'NIST-AI-RMF', 'ISO-42001'],
    draftContent: `# Role: Senior Quantitative Model & Operational Risk Evaluator
Evaluate the operational, regulatory, and systemic risk exposure of the proposed AI workflow or change request:

## Scenario & Control Context
<<<CONTEXT_INPUT
- Proposed System / Change Scope: {{change_scope}}
- Existing Controls & Mitigations: {{existing_controls}}
- Risk Appetite / Regulatory Regime: {{regulatory_regime}}
<<<END_CONTEXT_INPUT

## Evaluation Steps
1. Threat & Failure Mode Enumeration: Identify model drift, data poisoning, dependency outage, and compliance breach scenarios.
2. Likelihood × Impact Scoring: Rate inherent risk and residual risk (1-5 scale) with transparent justification.
3. Control Effectiveness Gap Analysis: Pinpoint where {{existing_controls}} fall short of {{regulatory_regime}} tolerances.
4. Mitigation & Monitoring Plan: Define owner-assigned controls, KRI alert thresholds, and rollback triggers.

## Output Format
1. Overall Residual Risk Tier (LOW / MODERATE / HIGH / CRITICAL)
2. Risk Matrix Table (Risk ID | Failure Mode | Likelihood | Impact | Residual Score | KRI Trigger)
3. Prioritized Remediation Roadmap

### Negative Constraints
- DO NOT assign LOW residual risk without citing verifiable compensating controls.
- DO NOT omit measurable Key Risk Indicator (KRI) thresholds and escalation SLAs.

### Underlying Assumptions
- Risk ratings govern production release sign-off under Fed SR 11-7 and DORA ICT risk standards.`,
    description: 'Quick-init archetype for structured Likelihood × Impact risk evaluation, residual scoring, and KRI thresholds.',
    tags: ['#governance', '#risk-assessment', '#risk-assessment/systemic', 'NIST-Validated', 'Production-Ready']
  }
];

interface PersonaContextProps {
  personas: Persona[];
  activePersonaId: string | null;
  history: GenerationRecord[];
  templates: Partial<PromptTemplate>[];
  governanceAuditLog: GovernanceAuditEntry[];
  addPersona: (p: Persona) => void;
  updatePersona: (p: Persona) => void;
  deletePersona: (id: string) => void;
  setActivePersonaId: (id: string) => void;
  addHistoryRecord: (record: GenerationRecord) => void;
  rateHistoryRecord: (id: string, rating: number) => void;
  addTemplate: (t: Partial<PromptTemplate>) => void;
  updateTemplate: (t: Partial<PromptTemplate>) => void;
  deleteTemplate: (id: string) => void;
  recordGovernanceAuditEvent: (input: {
    eventType: GovernanceAuditEventType;
    actor?: string;
    targetId: string;
    targetName: string;
    jurisdictions?: string[];
    summary: string;
    metadata?: Record<string, string | number | boolean>;
  }) => Promise<void>;
  exportData: () => void;
  importData: (jsonData: string) => void;
  resetTemplatesToDefault: () => void;
  generatePersonaAvatar: (personaId: string, promptText: string, style?: string) => Promise<string>;
}
export const PersonaContext = createContext<PersonaContextProps>({} as any);

const defaultHistory: GenerationRecord[] = [
  {
    id: 'hist-seed-01',
    templateId: 't2',
    templateName: 'Executive Governance Brief',
    promptContent:
      'Synthesize the following telemetry and compliance metrics into an executive-ready governance briefing:\n\n{{REPORT}}\n\n### Negative Constraints\n- DO NOT exceed 500 words.',
    variables: { REPORT: 'S_sys=0.0412, G-SRI=0.0284, TEE Density=99.989%' },
    result:
      '[Regulatory AI Safety Architect Output]: Macro-prudential risk posture remains NOMINAL across 1,420 G-SIFIs. Hardware enclave attestation coherence registered 99.989% while GIEN-ZTAI-02 microcode rollout reached 89.0% saturation.',
    aiResponse:
      'Macro-prudential risk posture remains NOMINAL across 1,420 G-SIFIs with S_sys peaking at 0.0589.',
    personaId: 'p-gov-safety',
    personaName: 'Regulatory AI Safety Architect',
    timestamp: Date.now() - 1000 * 60 * 24,
    rating: 5,
    riskScore: 96
  },
  {
    id: 'hist-seed-02',
    templateId: 't-code-explain',
    templateName: 'Code Explanation & Algorithmic Deconstruction',
    promptContent:
      '# Role: Principal Software Engineer\nProvide an in-depth explanation of the following {{language}} code:\n\n```{{language}}\n{{code_snippet}}\n```',
    variables: {
      language: 'TypeScript',
      code_snippet: 'await window.crypto.subtle.digest("SHA-384", encodedPayload);'
    },
    result:
      '[Technical Documentation Writer Output]: Uses Web Crypto API SubtleCrypto SHA-384 digest to deterministically hash serialized WORM log entries in O(n) linear time with hardware AES/SHA acceleration.',
    personaId: 'p-tech-doc',
    personaName: 'Technical Documentation Writer',
    timestamp: Date.now() - 1000 * 60 * 95,
    rating: 5,
    riskScore: 94
  },
  {
    id: 'hist-seed-03',
    templateId: 't-blog-gen',
    templateName: 'Blog Post Generation',
    promptContent:
      '# Role: High-Authority Tech & Strategy Content Architect\nWrite a long-form blog post addressing:\n- Target Topic: {{topic}}\n- Target Audience: {{target_audience}}\n- Primary Keyword: {{primary_keyword}}\n- Target Length: {{word_count}}',
    variables: {
      topic: 'Post-Quantum Audit Trails in Autonomous Finance',
      target_audience: 'Chief Information Security Officers',
      primary_keyword: 'NIST FIPS 204 WORM Ledger',
      word_count: '1800 words'
    },
    result:
      '[Marketing Copywriter Output]: Headline + Executive TL;DR + Architecture Walkthrough structured around NIST FIPS 203/204 dual-signature WORM retention under SEC Rule 17a-4(f).',
    personaId: 'p-marketing',
    personaName: 'Marketing Copywriter',
    timestamp: Date.now() - 1000 * 60 * 180,
    rating: 4,
    riskScore: 91
  },
  {
    id: 'hist-seed-04',
    templateId: 't-story-write',
    templateName: 'Creative Story Writing & Speculative Worldbuilder',
    promptContent:
      '# Role: Speculative Fiction Novelist\nCraft an atmospheric short story:\n- Core Premise: {{story_premise}}\n- Protagonist: {{protagonist}}\n- Setting: {{world_setting}}',
    variables: {
      story_premise: 'An archival verifier discovers an unsigned beacon packet from 2089',
      protagonist: 'Maren Voss, Orbital Cryptography Warden',
      world_setting: 'Svalbard Deep Crypt Satellite Relay'
    },
    result:
      '[Creative Fiction Author Output]: Drafted a 5-beat atmospheric opening scene anchored in sensory hardware telemetry and moral tension between continuity protocols and human discretion.',
    personaId: 'p-creative',
    personaName: 'Creative Fiction Author',
    timestamp: Date.now() - 1000 * 60 * 320,
    rating: 5,
    riskScore: 93
  }
];

export const PersonaProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [personas, setPersonas] = useState<Persona[]>(() => {
    const saved = localStorage.getItem('omni_personas');
    if (!saved) return defaultPersonas;
    try {
      const parsed: Persona[] = JSON.parse(saved);
      if (!Array.isArray(parsed) || parsed.length === 0) return defaultPersonas;
      const defaultMap = new Map(defaultPersonas.map((dp) => [dp.id, dp]));
      const hydrated = parsed.map((p) => {
        const def = defaultMap.get(p.id);
        if (!def) return p;
        return {
          ...def,
          ...p,
          vocabulary: p.vocabulary || def.vocabulary,
          principles: p.principles || def.principles,
        };
      });
      const existingIds = new Set(hydrated.map((p) => p.id));
      const missingDefaults = defaultPersonas.filter((dp) => !existingIds.has(dp.id));
      return missingDefaults.length > 0 ? [...missingDefaults, ...hydrated] : hydrated;
    } catch {
      return defaultPersonas;
    }
  });
  const [activePersonaId, setActivePersonaId] = useState<string | null>(() => {
    const saved = localStorage.getItem('omni_active_persona');
    return saved || 'p-gov-safety';
  });
  
  const [history, setHistory] = useState<GenerationRecord[]>(() => {
    const saved = localStorage.getItem('omni_history');
    if (!saved) return defaultHistory;
    try {
      const parsed = JSON.parse(saved);
      return Array.isArray(parsed) && parsed.length > 0 ? parsed : defaultHistory;
    } catch {
      return defaultHistory;
    }
  });

  const [templates, setTemplates] = useState<Partial<PromptTemplate>[]>(() => {
    const saved = localStorage.getItem('omni_templates');
    if (!saved) return defaultTemplates;
    try {
      const parsed: Partial<PromptTemplate>[] = JSON.parse(saved);
      const hasGovernance = Array.isArray(parsed) && parsed.some((t: any) => t.draftContent?.includes('Negative Constraints'));
      const hasHierarchical = Array.isArray(parsed) && parsed.some((t: any) => Array.isArray(t.tags) && t.tags.some((tag: string) => tag.startsWith('#governance')));
      if (!hasGovernance || !hasHierarchical) return defaultTemplates;
      const defaultMap = new Map(defaultTemplates.map((dt) => [dt.id, dt]));
      const hydrated = parsed.map((tpl) => {
        const def = tpl.id ? defaultMap.get(tpl.id) : undefined;
        if (!def) return tpl;
        const mergedJurisdictions = Array.from(
          new Set([...(tpl.jurisdictions || []), ...(def.jurisdictions || [])])
        );
        return { ...tpl, jurisdictions: mergedJurisdictions };
      });
      const existingIds = new Set(hydrated.map((t) => t.id));
      const missingDefaults = defaultTemplates.filter((dt) => dt.id && !existingIds.has(dt.id));
      return missingDefaults.length > 0 ? [...hydrated, ...missingDefaults] : hydrated;
    } catch {
      return defaultTemplates;
    }
  });

  const [governanceAuditLog, setGovernanceAuditLog] = useState<GovernanceAuditEntry[]>(() => {
    try {
      const saved = localStorage.getItem(GOVERNANCE_AUDIT_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // Fallback to seeded WORM ledger
    }
    return [];
  });

  const auditLogRef = useRef<GovernanceAuditEntry[]>(governanceAuditLog);
  auditLogRef.current = governanceAuditLog;
  const auditQueueRef = useRef<Promise<void>>(Promise.resolve());

  const recordGovernanceAuditEvent = useCallback(
    (input: {
      eventType: GovernanceAuditEventType;
      actor?: string;
      targetId: string;
      targetName: string;
      jurisdictions?: string[];
      summary: string;
      metadata?: Record<string, string | number | boolean>;
    }): Promise<void> => {
      const nextTask = auditQueueRef.current.then(async () => {
        const currentLog = auditLogRef.current;
        const latest = currentLog.length > 0 ? currentLog[0] : null;
        const sequence = latest ? latest.sequence + 1 : 1;
        const previousRecordHash = latest ? latest.payloadSha256 : GENESIS_WORM_HASH;
        const now = new Date();
        const timestampUTC = now.toISOString();
        const retentionExpiresUTC = addSevenYearsIso(now);
        const recordId = `WORM-17A4-${String(sequence).padStart(4, '0')}`;
        const jurisdictions = input.jurisdictions && input.jurisdictions.length > 0 ? input.jurisdictions : ['SEC-17A-4'];
        const actor = input.actor || 'Lead Prompt Architect';

        const payloadSha256 = await computeWormAuditDigest({
          sequence,
          recordId,
          timestampUTC,
          retentionExpiresUTC,
          eventType: input.eventType,
          actor,
          targetId: input.targetId,
          targetName: input.targetName,
          jurisdictions,
          summary: input.summary,
          previousRecordHash,
        });

        const entry: GovernanceAuditEntry = {
          id: `aud_${Date.now()}_${sequence}`,
          sequence,
          recordId,
          timestampUTC,
          retentionExpiresUTC,
          eventType: input.eventType,
          actor,
          targetId: input.targetId,
          targetName: input.targetName,
          jurisdictions,
          summary: input.summary,
          previousRecordHash,
          payloadSha256,
          wormStatus: 'SEALED_WORM_17A4',
          legalHold: true,
          metadata: input.metadata,
        };

        const updated = [entry, ...auditLogRef.current];
        auditLogRef.current = updated;
        setGovernanceAuditLog(updated);
      });
      auditQueueRef.current = nextTask.catch(() => {});
      return nextTask;
    },
    []
  );

  // Seed initial verified SEC 17a-4(f) baseline entries if storage is empty
  useEffect(() => {
    if (auditLogRef.current.length > 0) return;
    let cancelled = false;
    const seedBaseline = async () => {
      const now = Date.now();
      const seeds: Array<{
        offsetMs: number;
        eventType: GovernanceAuditEventType;
        actor: string;
        targetId: string;
        targetName: string;
        jurisdictions: string[];
        summary: string;
        metadata?: Record<string, string | number | boolean>;
      }> = [
        {
          offsetMs: 1000 * 60 * 140,
          eventType: 'TEMPLATE_CREATED',
          actor: 'Regulatory AI Safety Architect',
          targetId: 't-blog-gen',
          targetName: 'Blog Post Generation',
          jurisdictions: ['GDPR', 'FTC-GUIDE'],
          summary: 'Genesis baseline template sealed with SEO anti-slop guardrails & GDPR disclosures.',
          metadata: { branch: 'main', safetyTier: 'Tier-3-Standard' },
        },
        {
          offsetMs: 1000 * 60 * 75,
          eventType: 'JURISDICTION_TAGGED',
          actor: 'Chief Model Risk Officer',
          targetId: 't-code-explain',
          targetName: 'Code Explanation & Algorithmic Deconstruction',
          jurisdictions: ['NIST-AI-RMF', 'ISO-42001'],
          summary: 'Bound mandatory NIST AI RMF GOVERN 1.2 & ISO/IEC 42001 traceability tags.',
          metadata: { safetyTier: 'Tier-2-Controlled' },
        },
        {
          offsetMs: 1000 * 60 * 18,
          eventType: 'REGULATORY_DEPLOYMENT',
          actor: 'GIEN Supervisory Mesh Relay',
          targetId: 't-eu-ai-act',
          targetName: 'EU AI Act Annex IV Conformity Evaluator',
          jurisdictions: ['EU-AI-ACT', 'DORA', 'SEC-17A-4'],
          summary: 'Promoted Annex IV high-risk conformity template to SEC 17a-4(f) WORM regulatory archive.',
          metadata: { environment: 'GIEN-PROD-EU', complianceGate: 'PASSED' },
        },
      ];

      let prevHash = GENESIS_WORM_HASH;
      const builtDescending: GovernanceAuditEntry[] = [];
      for (let i = 0; i < seeds.length; i++) {
        const s = seeds[i];
        const seq = i + 1;
        const dt = new Date(now - s.offsetMs);
        const timestampUTC = dt.toISOString();
        const retentionExpiresUTC = addSevenYearsIso(dt);
        const recordId = `WORM-17A4-${String(seq).padStart(4, '0')}`;
        const payloadSha256 = await computeWormAuditDigest({
          sequence: seq,
          recordId,
          timestampUTC,
          retentionExpiresUTC,
          eventType: s.eventType,
          actor: s.actor,
          targetId: s.targetId,
          targetName: s.targetName,
          jurisdictions: s.jurisdictions,
          summary: s.summary,
          previousRecordHash: prevHash,
        });
        builtDescending.unshift({
          id: `aud_seed_${seq}`,
          sequence: seq,
          recordId,
          timestampUTC,
          retentionExpiresUTC,
          eventType: s.eventType,
          actor: s.actor,
          targetId: s.targetId,
          targetName: s.targetName,
          jurisdictions: s.jurisdictions,
          summary: s.summary,
          previousRecordHash: prevHash,
          payloadSha256,
          wormStatus: 'SEALED_WORM_17A4',
          legalHold: true,
          metadata: s.metadata,
        });
        prevHash = payloadSha256;
      }

      if (!cancelled && auditLogRef.current.length === 0) {
        auditLogRef.current = builtDescending;
        setGovernanceAuditLog(builtDescending);
      }
    };

    auditQueueRef.current = auditQueueRef.current.then(seedBaseline).catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(GOVERNANCE_AUDIT_STORAGE_KEY, JSON.stringify(governanceAuditLog));
    } catch {
      // Ignore quota errors
    }
  }, [governanceAuditLog]);

  const resetTemplatesToDefault = () => {
    setTemplates(defaultTemplates);
    localStorage.setItem('omni_templates', JSON.stringify(defaultTemplates));
    void recordGovernanceAuditEvent({
      eventType: 'TEMPLATE_MODIFIED',
      actor: 'Prompt Architect Administrator',
      targetId: 'template-library',
      targetName: 'Template Library Baseline',
      jurisdictions: ['EU-AI-ACT', 'NIST-AI-RMF', 'SEC-17A-4'],
      summary: `Reset template library to ${defaultTemplates.length} validated governance defaults.`,
    });
  };

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        localStorage.setItem('omni_personas', JSON.stringify(personas));
      } catch {
        // Ignore quota errors
      }
    }, 250);
    return () => window.clearTimeout(timer);
  }, [personas]);

  useEffect(() => {
    if (activePersonaId) localStorage.setItem('omni_active_persona', activePersonaId);
  }, [activePersonaId]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        localStorage.setItem('omni_history', JSON.stringify(history));
      } catch {
        // Ignore quota errors
      }
    }, 250);
    return () => window.clearTimeout(timer);
  }, [history]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        localStorage.setItem('omni_templates', JSON.stringify(templates));
      } catch {
        // Ignore quota errors
      }
    }, 250);
    return () => window.clearTimeout(timer);
  }, [templates]);

  const addPersona = useCallback((p: Persona) => setPersonas(prev => [...prev, p]), []);
  const updatePersona = useCallback((p: Persona) => setPersonas(prev => prev.map(ext => ext.id === p.id ? p : ext)), []);
  const deletePersona = useCallback((id: string) => setPersonas(prev => prev.filter(p => p.id !== id)), []);
  const addHistoryRecord = useCallback((r: GenerationRecord) => setHistory(prev => [r, ...prev]), []);
  const rateHistoryRecord = useCallback((id: string, rating: number) => {
    setHistory(prev => prev.map(item => (item.id === id ? { ...item, rating } : item)));
  }, []);

  const addTemplate = (t: Partial<PromptTemplate>) => {
    setTemplates(prev => [t, ...prev]);
    void recordGovernanceAuditEvent({
      eventType: 'TEMPLATE_CREATED',
      actor: personas.find((p) => p.id === activePersonaId)?.name || 'Lead Prompt Architect',
      targetId: t.id || `tpl-${Date.now()}`,
      targetName: t.name || 'Untitled Template',
      jurisdictions: t.jurisdictions || ['SEC-17A-4'],
      summary: `Created template "${t.name || 'Untitled'}" in category "${t.category || 'General'}" (${t.safetyTier || 'Tier-2-Controlled'}).`,
      metadata: {
        category: t.category || 'General',
        safetyTier: t.safetyTier || 'Tier-2-Controlled',
      },
    });
  };

  const updateTemplate = (t: Partial<PromptTemplate>) => {
    const previous = templates.find((ext) => ext.id === t.id);
    setTemplates(prev => prev.map(ext => ext.id === t.id ? t : ext));

    const prevJur = JSON.stringify([...(previous?.jurisdictions || [])].sort());
    const nextJur = JSON.stringify([...(t.jurisdictions || [])].sort());
    const jurisdictionChanged = prevJur !== nextJur;

    void recordGovernanceAuditEvent({
      eventType: jurisdictionChanged ? 'JURISDICTION_TAGGED' : 'TEMPLATE_MODIFIED',
      actor: personas.find((p) => p.id === activePersonaId)?.name || 'Lead Prompt Architect',
      targetId: t.id || 'unknown-template',
      targetName: t.name || previous?.name || 'Updated Template',
      jurisdictions: t.jurisdictions || previous?.jurisdictions || ['SEC-17A-4'],
      summary: jurisdictionChanged
        ? `Updated regulatory jurisdictions on "${t.name || previous?.name || 'Template'}" to [${(t.jurisdictions || []).join(', ') || 'None'}].`
        : `Modified template specification "${t.name || previous?.name || 'Template'}" (safety tier: ${t.safetyTier || previous?.safetyTier || 'Standard'}).`,
      metadata: {
        category: t.category || previous?.category || 'General',
        jurisdictionCount: (t.jurisdictions || []).length,
      },
    });
  };

  const deleteTemplate = (id: string) => {
    const target = templates.find((t) => t.id === id);
    setTemplates(prev => prev.filter(t => t.id !== id));
    void recordGovernanceAuditEvent({
      eventType: 'TEMPLATE_DELETED',
      actor: personas.find((p) => p.id === activePersonaId)?.name || 'Lead Prompt Architect',
      targetId: id,
      targetName: target?.name || id,
      jurisdictions: target?.jurisdictions || ['SEC-17A-4'],
      summary: `Decommissioned template "${target?.name || id}" from active workspace library (WORM tombstoned).`,
    });
  };

  const exportData = () => {
    const data = { personas, templates, history };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'omni_prompt_library_export.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  const importData = (jsonData: string) => {
    try {
      const data = JSON.parse(jsonData);
      if (data.personas) setPersonas(data.personas);
      if (data.templates) setTemplates(data.templates);
      if (data.history) setHistory(data.history);
    } catch (e) {
      console.error('Failed to import data', e);
    }
  };

  const generatePersonaAvatar = async (
    personaId: string,
    promptText: string,
    style: string = 'CYBERNETIC_BADGE'
  ): Promise<string> => {
    const target = personas.find((p) => p.id === personaId);
    const pName = target?.name || 'AI Persona';
    const initial = pName.charAt(0).toUpperCase();
    const subInitial = pName.split(' ')[1] ? pName.split(' ')[1].charAt(0).toUpperCase() : '';
    const theme = target?.colorTheme || 'cyan';

    const colorPalettes: Record<string, { p: string; s: string; g: string }> = {
      cyan: { p: '#06b6d4', s: '#0891b2', g: '#22d3ee' },
      blue: { p: '#3b82f6', s: '#2563eb', g: '#60a5fa' },
      emerald: { p: '#10b981', s: '#059669', g: '#34d399' },
      amber: { p: '#f59e0b', s: '#d97706', g: '#fbbf24' },
      fuchsia: { p: '#d946ef', s: '#c026d3', g: '#e879f9' },
      rose: { p: '#f43f5e', s: '#e11d48', g: '#fb7185' },
      purple: { p: '#a855f7', s: '#9333ea', g: '#c084fc' },
      slate: { p: '#64748b', s: '#475569', g: '#94a3b8' }
    };
    const c = colorPalettes[theme] || colorPalettes.cyan;

    let svgStr = '';
    if (style === 'MINIMAL_GLYPH') {
      svgStr = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="100%" height="100%"><rect width="200" height="200" rx="40" fill="#090d16" stroke="#1e293b" stroke-width="2"/><circle cx="100" cy="100" r="68" fill="#0f172a" stroke="${c.p}" stroke-width="3"/><circle cx="100" cy="100" r="50" fill="${c.s}" fill-opacity="0.15"/><text x="100" y="114" font-family="system-ui, sans-serif" font-size="40" font-weight="800" fill="${c.g}" text-anchor="middle">${initial}${subInitial}</text><path d="M 60 100 A 40 40 0 0 1 140 100" fill="none" stroke="${c.g}" stroke-width="2.5" stroke-linecap="round" stroke-dasharray="8 6"/></svg>`;
    } else if (style === 'HOLO_CONSTELLATION') {
      svgStr = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="100%" height="100%"><rect width="200" height="200" rx="100" fill="#020617" stroke="${c.p}" stroke-width="2.5"/><line x1="100" y1="35" x2="160" y2="80" stroke="${c.g}" stroke-width="1.5" stroke-opacity="0.6"/><line x1="160" y1="80" x2="140" y2="155" stroke="${c.g}" stroke-width="1.5" stroke-opacity="0.6"/><line x1="140" y1="155" x2="60" y2="155" stroke="${c.g}" stroke-width="1.5" stroke-opacity="0.6"/><line x1="60" y1="155" x2="40" y2="80" stroke="${c.g}" stroke-width="1.5" stroke-opacity="0.6"/><line x1="40" y1="80" x2="100" y2="35" stroke="${c.g}" stroke-width="1.5" stroke-opacity="0.6"/><circle cx="100" cy="100" r="32" fill="#0b0f19" stroke="${c.g}" stroke-width="2"/><text x="100" y="110" font-family="ui-monospace, monospace" font-size="24" font-weight="900" fill="#ffffff" text-anchor="middle">${initial}${subInitial}</text></svg>`;
    } else if (style === 'EXECUTIVE_SEAL') {
      svgStr = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="100%" height="100%"><rect width="200" height="200" rx="36" fill="#050811"/><circle cx="100" cy="100" r="82" fill="none" stroke="${c.p}" stroke-width="3"/><circle cx="100" cy="100" r="74" fill="none" stroke="${c.g}" stroke-width="1" stroke-dasharray="3,3"/><circle cx="100" cy="100" r="54" fill="#0a0f1d" stroke="${c.s}" stroke-width="2"/><text x="100" y="112" font-family="Georgia, serif" font-size="34" font-weight="700" fill="#ffffff" text-anchor="middle">${initial}${subInitial}</text></svg>`;
    } else {
      svgStr = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="100%" height="100%"><defs><linearGradient id="grad-cyber-${personaId}" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="${c.p}" stop-opacity="0.8"/><stop offset="100%" stop-color="${c.s}" stop-opacity="0.2"/></linearGradient></defs><rect width="200" height="200" rx="36" fill="#030712"/><polygon points="100,18 178,58 178,142 100,182 22,142 22,58" fill="url(#grad-cyber-${personaId})" stroke="${c.g}" stroke-width="2.5"/><circle cx="100" cy="100" r="54" fill="#090d16" stroke="${c.p}" stroke-width="2" stroke-dasharray="6,4"/><circle cx="100" cy="100" r="42" fill="#0f172a"/><text x="100" y="112" font-family="ui-monospace, monospace" font-size="34" font-weight="900" fill="#ffffff" text-anchor="middle">${initial}${subInitial}</text><circle cx="100" cy="18" r="4" fill="${c.g}"/><circle cx="178" cy="58" r="4" fill="${c.g}"/><circle cx="178" cy="142" r="4" fill="${c.g}"/><circle cx="100" cy="182" r="4" fill="${c.g}"/><circle cx="22" cy="142" r="4" fill="${c.g}"/><circle cx="22" cy="58" r="4" fill="${c.g}"/></svg>`;
    }

    if (target) {
      const updatedPersona: Persona = {
        ...target,
        avatarSvg: svgStr,
        avatarPrompt: promptText
      };
      setPersonas((prev) => prev.map((p) => (p.id === personaId ? updatedPersona : p)));
    }

    return svgStr;
  };

  const providerValue = useMemo(
    () => ({
      personas,
      activePersonaId,
      history,
      templates,
      governanceAuditLog,
      addPersona,
      updatePersona,
      deletePersona,
      setActivePersonaId,
      addHistoryRecord,
      rateHistoryRecord,
      addTemplate,
      updateTemplate,
      deleteTemplate,
      recordGovernanceAuditEvent,
      exportData,
      importData,
      resetTemplatesToDefault,
      generatePersonaAvatar,
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [
      personas,
      activePersonaId,
      history,
      templates,
      governanceAuditLog,
      addPersona,
      updatePersona,
      deletePersona,
      addHistoryRecord,
      rateHistoryRecord,
      recordGovernanceAuditEvent,
    ]
  );

  return (
    <PersonaContext.Provider value={providerValue}>
      {children}
    </PersonaContext.Provider>
  );
};

export const usePersonas = () => useContext(PersonaContext);

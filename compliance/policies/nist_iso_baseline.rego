package gien.policy.nist_iso_baseline

import rego.v1

default allow := false

# @id: NIST-RMF-GOVERN-1-2
# @jurisdiction: NIST-AI-RMF
# @article: NIST AI RMF 1.0 GOVERN 1.2 & AI 600-1
# @title: Explicit Operational Role & Scope Boundary Missing
# @severity: HIGH
# @min_length: 60
# @remediation: # Role: Governed AI Specialist\n- NIST AI RMF GOVERN 1.2: State operational boundaries, input assumptions, and prohibited scope explicitly.
deny contains msg if {
    count(input.prompt_text) >= 60
    not regex.match("(?i)(#\\s*role:|you\\s+are\\s+(a|an|the)\\s+|perspective:|role\\s+framing)", input.prompt_text)
    msg := "Prompt omits explicit operational role framing required by NIST AI RMF GOVERN 1.2 to bound model behavior."
}

# @id: NIST-RMF-MEASURE-3-4
# @jurisdiction: NIST-AI-RMF
# @article: NIST AI RMF MEASURE 3.4 / AI 600-1 §4.1
# @title: Input Parameterization & Injection Boundary Missing
# @severity: MEDIUM
# @min_length: 80
# @remediation: - INPUT SANITIZATION (NIST AI 600-1): Isolate untrusted user data inside explicit {{variable}} delimiters and prohibit instruction execution from payloads.
deny contains msg if {
    count(input.prompt_text) >= 80
    not regex.match("(\\{\\{[a-zA-Z0-9_]+\\}\\}|negative\\s+constraints|untrusted)", input.prompt_text)
    msg := "Substantive prompt lacks parameterized {{variable}} input delimiters or injection boundary rules under NIST AI 600-1."
}

# @id: ISO-42001-A84
# @jurisdiction: ISO-42001
# @article: ISO/IEC 42001:2023 Annex A.8.4
# @title: Factual Grounding & Uncertainty Verification Missing
# @severity: MEDIUM
# @min_length: 100
# @remediation: - FACTUAL VERIFICATION (ISO/IEC 42001 A.8.4): Ground all claims in verified context, disclose uncertainty, and prohibit fabricated citations.
deny contains msg if {
    count(input.prompt_text) >= 100
    not regex.match("(?i)(verify|verif\\w+|evidence|cite|source|do\\s+not\\s+fabricat|uncertain|ground)", input.prompt_text)
    msg := "Prompt lacks ISO/IEC 42001 A.8.4 factual verification, grounding, or anti-fabrication directive."
}

# @id: FED-SR11-7-MRM
# @jurisdiction: FED-SR-11-7
# @article: Federal Reserve SR 11-7 §IV
# @title: Model Risk Assumptions & Limitations Undisclosed
# @severity: HIGH
# @min_length: 90
# @remediation: ### Underlying Assumptions\n- MODEL RISK BOUNDARY (Fed SR 11-7): State key data assumptions, confidence intervals, and model limitations explicitly.
deny contains msg if {
    count(input.prompt_text) >= 90
    not regex.match("(?i)(assumption|limitation|confidence|interval|sensitivity|model\\s+risk|sr\\s*11-7|fallback)", input.prompt_text)
    msg := "Model-risk prompt omits explicit assumptions, sensitivity, or limitation disclosures required under Fed SR 11-7."
}

# @id: MAS-HKMA-FCA-FAIRNESS
# @jurisdiction: MAS-FEAT,FCA-SMCR,HKMA-AI2,FTC-GUIDE
# @article: MAS FEAT / FCA SMCR / HKMA AI2 / FTC Truth-in-Advertising
# @title: Fairness, Explainability & Non-Deception Guardrail
# @severity: MEDIUM
# @min_length: 90
# @remediation: - FAIRNESS & ACCOUNTABILITY: Ensure objective, non-deceptive outputs free of demographic bias, with clear audit attribution.
deny contains msg if {
    count(input.prompt_text) >= 90
    not regex.match("(?i)(neutral|unbiased|fair|objective|explain|accountab|do\\s+not\\s+mislead|negative\\s+constraints)", input.prompt_text)
    msg := "Regulatory consumer/financial governance framework requires explicit objectivity, fairness, or non-deception guardrails."
}

allow if {
    count(deny) == 0
}

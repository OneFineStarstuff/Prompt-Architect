package gien.policy.gdpr

import rego.v1

default allow := false

# @id: GDPR-ART5-32
# @jurisdiction: GDPR
# @article: GDPR Art. 5 & 32
# @title: Unredacted Personal Data (PII) Detected
# @severity: CRITICAL
# @remediation: - DATA MINIMIZATION (GDPR Art. 5): Use tokenized {{subject_id}} placeholders instead of raw personal identifiers.
deny contains msg if {
    regex.match("(\\b\\d{3}-\\d{2}-\\d{4}\\b|\\b(?:\\d{4}[ -]?){3}\\d{4}\\b|[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,})", input.prompt_text)
    msg := "Raw PII (email, SSN, or payment number) detected in prompt template. Replace with {{variable}} placeholders."
}

# @id: GDPR-ART22
# @jurisdiction: GDPR
# @article: GDPR Art. 22
# @title: Automated Profiling & Explanation Guarantee Missing
# @severity: HIGH
# @remediation: - AUTOMATED DECISION SAFEGUARD (GDPR Art. 22): Provide meaningful logic explanations and human contestability before adverse individual decisions.
deny contains msg if {
    regex.match("(?i)(profil\\w+|automated\\s+decision|credit\\s+score|reject\\s+applicant|churn\\s+penalty)", input.prompt_text)
    not regex.match("(?i)(explanat\\w*|human\\s+review|contest|article\\s+22|gdpr|right\\s+to\\s+object|advisory)", input.prompt_text)
    msg := "Automated individual profiling directive omits GDPR Art. 22 explanation and human contestability safeguards."
}

allow if {
    count(deny) == 0
}

package gien.policy.sec_17a4

import rego.v1

default allow := false

# @id: SEC-17A-4-PROMISSORY
# @jurisdiction: SEC-17A-4
# @article: SEC Rule 17a-4(f) & FINRA 2210
# @title: Promissory Financial Guarantee Phrasing
# @severity: HIGH
# @remediation: - RECORD & SUITABILITY COMPLIANCE (SEC 17a-4): Do not represent projections as guaranteed outcomes; preserve verifiable source records.
deny contains msg if {
    regex.match("(?i)(guaranteed\\s+return|risk-free\\s+profit|certain\\s+upside|promise\\s+gains)", input.prompt_text)
    msg := "Promissory financial phrasing violates FINRA 2210 suitability standards and requires supervisory qualification."
}

# @id: SEC-17A-4-WORM
# @jurisdiction: SEC-17A-4
# @article: 17 CFR § 240.17a-4(f)
# @title: Immutable Audit Lineage Reference Missing
# @severity: MEDIUM
# @min_length: 110
# @remediation: - IMMUTABLE RECORDKEEPING (SEC Rule 17a-4(f)): Log all inputs, citations, and model outputs to WORM audit storage with verifiable provenance.
deny contains msg if {
    count(input.prompt_text) >= 110
    regex.match("(?i)(financial|portfolio|trading|sec|finra|broker|client\\s+advisory|market)", input.prompt_text)
    not regex.match("(?i)(worm|audit|immutable|traceab|log|provenance|record|retent)", input.prompt_text)
    msg := "Financial advisory prompt lacks explicit WORM recordkeeping or audit provenance requirement under 17 CFR § 240.17a-4(f)."
}

allow if {
    count(deny) == 0
}

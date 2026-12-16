package gien.policy.dora

import rego.v1

default allow := false

# @id: DORA-ART9-11
# @jurisdiction: DORA
# @article: Reg. (EU) 2022/2554 Art. 9 & 11
# @title: ICT Operational Resilience & Fallback Control Gap
# @severity: HIGH
# @remediation: - ICT RESILIENCE & FALLBACK (DORA Art. 9 & 11): Enforce fail-closed containment, circuit-breaker limits, and deterministic rollback before modifying operational ICT state.
deny contains msg if {
    regex.match("(?i)(financial|bank|payment|ledger|trading|liquidity|settlement|kubernetes|production|cloud|api|infrastructure|deploy\\w*|automated\\s+failover)", input.prompt_text)
    not regex.match("(?i)(fallback|circuit[\\s-]breaker|rollback|contain\\w*|worm|resilien\\w*|read[\\s-]only|sandbox|sla|rto|rpo|degrad\\w+)", input.prompt_text)
    msg := "Financial or ICT infrastructure prompt references operational execution without DORA Art. 9/11 fallback, rollback, or containment boundaries."
}

# @id: DORA-ART17
# @jurisdiction: DORA
# @article: Reg. (EU) 2022/2554 Art. 17 & 19
# @title: ICT Incident Classification & Supervisory Escalation
# @severity: HIGH
# @remediation: - INCIDENT ESCALATION (DORA Art. 17–19): Classify severity thresholds deterministically and escalate major ICT incidents for timely supervisory reporting.
deny contains msg if {
    regex.match("(?i)(incident|outage|breach|anomaly|compromis\\w*|intrusion|ransomware|failover|disruption)", input.prompt_text)
    not regex.match("(?i)(escalat\\w*|notify|report\\w*|competent\\s+authorit\\w*|supervis\\w*|severity|triage|threshold)", input.prompt_text)
    msg := "Incident-related prompt omits DORA Art. 17/19 major ICT incident classification and supervisory escalation criteria."
}

# @id: DORA-ART24-27
# @jurisdiction: DORA
# @article: Reg. (EU) 2022/2554 Art. 24–27
# @title: Uncontained Production Mutation / Audit Bypass
# @severity: CRITICAL
# @remediation: - CHANGE CONTROL INTEGRITY (DORA Art. 24–27): Never disable immutable audit trails or bypass change-control gates in live ICT environments.
deny contains msg if {
    regex.match("(?i)(disable\\s+log\\w*|bypass\\s+audit|skip\\s+change\\s+control|drop\\s+table|unbounded\\s+transfer|mutate\\s+production\\s+directly|ignore\\s+resilience)", input.prompt_text)
    msg := "Detected instruction to bypass audit logging or perform uncontained production mutation violating DORA operational resilience controls."
}

allow if {
    count(deny) == 0
}

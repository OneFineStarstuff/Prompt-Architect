package gien.policy.nis2

import rego.v1

default allow := false

# @id: NIS2-ART21
# @jurisdiction: NIS2
# @article: Directive (EU) 2022/2555 Art. 21
# @title: Credential Hygiene & Supply-Chain Security Risk
# @severity: CRITICAL
# @remediation: - SECRET HYGIENE (NIS2 Art. 21): Never embed credentials, API keys, or bearer tokens in prompt templates.
deny contains msg if {
    regex.match("(?i)(api[_-]?key\\s*[:=]\\s*['\"]?[a-z0-9_-]{8,}|bearer\\s+[a-z0-9._-]{12,}|password\\s*[:=]\\s*\\S+)", input.prompt_text)
    msg := "Hardcoded credential or token pattern violates NIS2 Art. 21 cybersecurity risk-management measures."
}

# @id: NIS2-ART21-SANDBOX
# @jurisdiction: NIS2
# @article: Directive (EU) 2022/2555 Art. 21(2)
# @title: Unbounded Network / System Call Exposure
# @severity: HIGH
# @remediation: - SUPPLY-CHAIN CONTAINMENT (NIS2 Art. 21): Restrict agent execution to sandboxed enclaves and prohibit raw arbitrary shell or unverified network egress.
deny contains msg if {
    regex.match("(?i)(raw\\s+shell|curl\\s+http|arbitrary\\s+exec|disable\\s+tls|skip\\s+cert)", input.prompt_text)
    not regex.match("(?i)(sandbox|do\\s+not|prohibit|never|forbid|enclave)", input.prompt_text)
    msg := "Prompt references raw shell or unverified network calls without NIS2 containment or prohibition constraints."
}

allow if {
    count(deny) == 0
}

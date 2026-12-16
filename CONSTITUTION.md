# CFE-1.0 Constitutional Framework & Non-Negotiable Invariants

This constitution binds all Omni-Sentinel supervisory agents, OPA/Rego policy bundles, CI gates, and prompt governance pipelines. No runtime configuration, branch merge, or model promotion may violate Invariants **CI-001 through CI-024**.

## Core Architectural Mandates

1. **Zero Kernel Escape (`CI-001` / `p(doom)_kernel == 0.0000`)**
   - Unsandboxed execution, unauthorized parameter mutation, and autonomous safety bypasses are unconditionally blocked at kernel and OPA evaluation layers.
2. **Deterministic Audit Provenance (`CI-004` / SEC Rule 17a-4(f))**
   - All prompt mutations, jurisdiction tags, policy deployments, and supervisory actions must emit SHA-256 hash-chained records anchored to WORM storage and dual-signed under NIST FIPS 204 (`ML-DSA-87`) / FIPS 205 (`SLH-DSA`).
3. **Human-in-the-Loop Quorum (`CI-009` / EU AI Act Art. 14)**
   - High-consequence prompt deployments and systemic intervention triggers require multi-operator supervisory review and explicit human sign-off.
4. **Confidential Compute Attestation Floor (`CI-014` / DORA Art. 9)**
   - Production inference nodes must present valid hardware RTEE quotes (AMD SEV-SNP / Intel TDX / H100 CC) with PCR coherence `>= 99.98%`.
5. **Semantic Drift & Negative Constraint Enforcement (`CI-019` / `Δ_drift <= 5.0%`)**
   - Production prompt templates must embed explicit `### Negative Constraints` and `### Underlying Assumptions` sections verified pre-commit in the Impact Sandbox.
6. **Reproducible Non-Stochastic Governance UI & CI (`CI-024`)**
   - Rendering, SVG gradient IDs, and CI evaluation gates must prohibit non-deterministic `Math.random()` inside render paths (`no-math-random` ESLint invariant).

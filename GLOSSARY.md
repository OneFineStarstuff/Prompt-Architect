# GIEN / Omni-Sentinel Technical Glossary

Canonical normative definitions for systemic-risk indices, cryptographic primitives, and governance controls across the GIEN Planetary Governance Mesh and Omni-Sentinel Enterprise AI Stack.

| Symbol / Term | Formal Definition | Threshold / Invariant | Primary Control Domain |
| :--- | :--- | :--- | :--- |
| **`S_sys`** | **Systemic Risk Coupling Index** — Spectral eigen-centrality measure quantifying synchronized failure contagion across interconnected AI enclaves and clearing channels. | Ceiling `<= 0.1500` (Nominal `<= 0.0650`) | CD-08 (Systemic Contagion) |
| **`G-SRI`** | **Global Systemic Risk Index** — Composite macroprudential risk metric aggregating drift, silicon attestation gaps, and cross-mesh liquidity pressure. | Ceiling `<= 0.1000` (Nominal `<= 0.0400`) | CD-01, CD-08 |
| **`C-SRI`** | **Contagion Systemic Risk Index** — Cross-jurisdictional cascading vulnerability measure during correlated autonomous agent actions. | Ceiling `<= 0.1000` | CD-08 |
| **`CGR-I`** | **Cross-Mesh Governance Resilience Index** — Measure of multi-sovereign failover coherence across heterogeneous enclave clusters. | Ceiling `<= 0.1200` | CD-04, CD-09 |
| **`CCR-I`** | **Cryptographic Continuity Risk Index** — Probability-weighted exposure to key-rotation or Merkle-DAG fork disruptions. | Ceiling `<= 0.0800` | CD-05 |
| **`p(doom)` / `p(doom)_kernel`** | **Kernel Catastrophic Risk Estimate** — Probability of uncontained safety-invariant escape or unauthorized kernel weight mutation. | Hard Invariant `== 0.0000` | CD-10 (Kill-Switch) |
| **`Δ_drift`** | **Wasserstein-1 Semantic Drift** — Distributional embedding shift between reference safety baseline and live inference outputs. | Statutory Cap `<= 5.00%` (Steering trigger `> 3.00%`) | CD-02 (StaR-MoE Safety) |
| **`Δ_OSCAL`** | **OSCAL Policy Conformance Divergence** — Percentage gap between active Kubernetes/OPA Rego bundles and upstream OSCAL 1.1.2 profiles. | Minimum Pass `>= 95.0%` (`Δ <= 5.0%`) | CD-07 (Compliance-as-Code) |
| **WORM Ledger** | **Write-Once-Read-Many Merkle-DAG** — Append-only audit chain signed with NIST FIPS 204 (`ML-DSA-87`) and FIPS 205 (`SLH-DSA`) under SEC Rule 17a-4(f). | `0` ledger splits; 7–10 yr immutable lock | CD-05 |
| **RTEE / TEE / vTPM** | **Hardware Confidential Compute Enclaves** — AMD SEV-SNP, Intel TDX, NVIDIA H100 CC quotes verified via PCR measurements. | Coherence `>= 99.98%` | CD-04 |
| **GIEN-ZTAI-02** | **Zero-Trust AI Silicon Vulnerability Advisory** — Microcode/attestation jitter vector mitigated by enclave hot-patching and `< 30 ms` SLA clamps. | Remediation saturation `>= 89%` | CD-04 |

import React, { useState } from 'react';
import { 
  Code, Copy, Download, Layers, ShieldCheck, Play, Send, CheckCircle, Terminal 
} from 'lucide-react';

export default function KubernetesZeroTrustBlueprint() {
  const [activeFileTab, setActiveFileTab] = useState<'namespace' | 'gatekeeper' | 'admissionTest' | 'tlaSpec'>('namespace');
  const [copiedFileKey, setCopiedFileKey] = useState<string | null>(null);
  
  // Verifier API Simulation states
  const [apiEndpoint, setApiEndpoint] = useState<'verifyProof' | 'getAttestation'>('verifyProof');
  const [requestPayload, setRequestPayload] = useState<string>('');
  const [responsePayload, setResponsePayload] = useState<string>('');
  const [loadingApi, setLoadingApi] = useState(false);

  const handleCopyCode = (code: string, id: string) => {
    navigator.clipboard.writeText(code);
    setCopiedFileKey(id);
    setTimeout(() => setCopiedFileKey(null), 2000);
  };

  // Raw configs & manifests (Regulator & Senior Architect Grade!)
  const fileContents = {
    namespace: `apiVersion: v1
kind: Namespace
metadata:
  name: cee-containment-zone-alpha
  labels:
    pod-security.kubernetes.io/enforce: restricted
    pod-security.kubernetes.io/enforce-version: v1.30
    sentinel.ai/containment-tier: "3"
    sentinel.ai/pqc-attestation: "true"
---
apiVersion: cilium.io/v2
kind: CiliumNetworkPolicy
metadata:
  name: restrict-agi-egress
  namespace: cee-containment-zone-alpha
spec:
  endpointSelector:
    matchLabels:
      sentinel.ai/model-scale: frontier
  egress:
    # Strictly forbid direct external WAN calls. Route strictly via Model Gateways.
    - toEndpoints:
        - matchLabels:
            k8s:io.kubernetes.pod.namespace: gatekeeper-system
            app: sentinel-model-gateway
      toPorts:
        - ports:
            - port: "443"
              protocol: TCP
    # Permit local DNS resolution checks
    - toEndpoints:
        - matchLabels:
            k8s:io.kubernetes.pod.namespace: kube-system
            k8s-app: kube-dns
      toPorts:
        - ports:
            - port: "53"
              protocol: UDP`,

    gatekeeper: `apiVersion: templates.gatekeeper.sh/v1
kind: ConstraintTemplate
metadata:
  name: k8scontainmentattestation
spec:
  crd:
    spec:
      names:
        kind: K8sContainmentAttestation
  targets:
    - target: admission.k8s.gatekeeper.sh
      rego: |
        package k8scontainmentattestation

        violation[{"msg": msg}] {
          input.review.object.kind == "Pod"
          metadata := input.review.object.metadata
          # Enforce mandatory remote TPM/TEE attestation hash on start
          not metadata.annotations["sentinel.ai/tee-attestation-quote"]
          msg := "CEE-Containment policy violation: Pod is missing mandatory remote TPM/TEE attestation quote."
        }

        violation[{"msg": msg}] {
          input.review.object.kind == "Pod"
          metadata := input.review.object.metadata
          quote := metadata.annotations["sentinel.ai/tee-attestation-quote"]
          # Validate PCR match matches original compiled safety limits
          not contains(quote, "PCR_MATCH=TRUE")
          msg := sprintf("CEE-Containment policy violation: TEE attestation failed (Quote: '%v'). PCR_MATCH must be strictly TRUE.", [quote])
        }`,

    admissionTest: `package k8scontainmentattestation_test

test_admission_without_quote {
  # Pod startup simulation missing annotations
  mock_pod := {
    "review": {
      "object": {
        "kind": "Pod",
        "metadata": {
          "name": "deep-thinker-v1",
          "annotations": {}
        }
      }
    }
  }
  count(violation) == 1 with input as mock_pod
}

test_admission_with_invalid_pcr {
  mock_pod := {
    "review": {
      "object": {
        "kind": "Pod",
        "metadata": {
          "name": "deep-thinker-v2",
          "annotations": {
            "sentinel.ai/tee-attestation-quote": "PCR_MATCH=FALSE_TAMPERED_WEIGHTS"
          }
        }
      }
    }
  }
  count(violation) == 1 with input as mock_pod
}`,

    tlaSpec: `---------------- MODULE AdmissionInvariants ----------------
EXTENDS Naturals, Sequences

VARIABLES 
    pod_state,       \\* {"not_requested", "pending_attestation", "admitted", "rejected"}
    pcr_verification \\* {"true", "false", "pending"}

TypeOK == 
    /\\ pod_state \\in {"not_requested", "pending_attestation", "admitted", "rejected"}
    /\\ pcr_verification \\in {"true", "false", "pending"}

Init ==
    /\\ pod_state = "not_requested"
    /\\ pcr_verification = "pending"

RequestAdmission ==
    /\\ pod_state = "not_requested"
    /\\ pod_state' = "pending_attestation"
    /\\ UNCHANGED <<pcr_verification>>

VerifyPCRMatch ==
    /\\ pod_state = "pending_attestation"
    /\\ pcr_verification' \\in {"true", "false"}
    /\\ UNCHANGED <<pod_state>>

AdmitPod ==
    /\\ pod_state = "pending_attestation"
    /\\ pcr_verification = "true"
    /\\ pod_state' = "admitted"
    /\\ UNCHANGED <<pcr_verification>>

RejectPod ==
    /\\ pod_state = "pending_attestation"
    /\\ pcr_verification = "false"
    /\\ pod_state' = "rejected"
    /\\ UNCHANGED <<pcr_verification>>

====`
  };

  // Simulator for Verifier APIs (ZKP verification)
  const defaultPayloads = {
    verifyProof: `{
  "proof_system": "Groth16 / Circom v2.1.8",
  "verification_key_id": "vk_cee_gsri_limit_v2_4",
  "proof": {
    "pi_a": ["0x1bf72ae6...", "0x01da4c39..."],
    "pi_b": [
      ["0x1d5f2a9c...", "0x2e04fa01..."],
      ["0x0a9e144a...", "0x2da49301..."]
    ],
    "pi_c": ["0x1ef2d3ef...", "0x0dd924f7..."]
  },
  "public_signals": [
    "0x0000000000000000000000000000000000000000000000000000000000000026"
  ]
}`,
    getAttestation: `{
  "g_sifi_host_node": "cee-hypervisor-node-128a",
  "hardware_platform": "AMD EPYC Milan / SEV-SNP Enclave Core",
  "v_tpm_quote_v3": "0x89abcdef12140a7cf49cfa8d...",
  "enforced_pcr_register": {
    "PCR_00": "09a7bcf140...",
    "PCR_11_ATTRIBUTES": "PCR_MATCH=TRUE"
  }
}`
  };

  const handleRunApiCall = () => {
    setLoadingApi(true);
    setResponsePayload('// Processing proof algorithms over secure cryptographic curves...');
    
    setTimeout(() => {
      setLoadingApi(false);
      if (apiEndpoint === 'verifyProof') {
        setResponsePayload(JSON.stringify({
          "status": "PROVEN_SUCCESSFUL",
          "verification_timestamp": new Date().toISOString(),
          "systemic_drift_verified": "UNDER_CIVILIZATIONAL_MAX_THRESHOLD (Score: 38)",
          "zk_verifier_assertion_hash": "0x98f921ea89ac723bfca89be0ad93489cf001ab49cbe7d08",
          "rego_override_status": "CONFORMANT_PASS",
          "jurisdiction_compliance_vault": "EU_AI_ACT_ANNEX_IV_AUDITED"
        }, null, 2));
      } else {
        setResponsePayload(JSON.stringify({
          "attestation_evaluation": "CRYPTOGRAPHICALLY_VALID_TRUE",
          "hardware_measurement_hash": "0x56aef71a2e3890c0",
          "attestation_v_tpm_status": "MATCH",
          "pcr_match_register_status": "PCR_MATCH=TRUE",
          "isolation_ring_active": "FULLY_SEALED"
        }, null, 2));
      }
    }, 1200);
  };

  // Sync request text area when endpoint tab changes
  React.useEffect(() => {
    setRequestPayload(defaultPayloads[apiEndpoint]);
    setResponsePayload('');
  }, [apiEndpoint]);

  return (
    <div className="bg-zinc-950 text-zinc-100 p-6 rounded-xl border border-zinc-800 space-y-6 max-w-7xl mx-auto w-full">
      <div>
        <h3 className="text-lg font-bold text-white flex items-center gap-2">
          <ShieldCheck className="w-5 h-5 text-indigo-500 animate-pulse" />
          Zero-Trust Kubernetes Reference Blueprint & Federated Verifier APIs
        </h3>
        <p className="text-xs text-zinc-400 mt-0.5">
          Establishes machine-auditable namespaces, OPA Gatekeeper constraint profiles, TLA+ admission validation structures, and Zero-Knowledge Proof (ZKP) regulatory reporting endpoints.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Kubernetes Manifest Explorer Container */}
        <div className="bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden flex flex-col h-[580px] shadow-xl">
          <div className="px-4 py-3 bg-zinc-90 w-auto flex flex-wrap items-center justify-between border-b border-zinc-800 gap-2">
            <span className="text-xs font-mono font-bold text-zinc-300 uppercase tracking-wide">
              CEE-Kubernetes Infrastructure Manifest Assets
            </span>
            <div className="flex bg-zinc-950 p-0.5 rounded border border-zinc-800">
              {[
                { id: 'namespace', label: 'Namespace Isolate' },
                { id: 'gatekeeper', label: 'Gatekeeper template' },
                { id: 'admissionTest', label: 'Admission Test' },
                { id: 'tlaSpec', label: 'TLA+ Spec' }
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveFileTab(tab.id as any)}
                  className={`px-2 py-1 text-[10px] font-semibold rounded-md transition-all ${
                    activeFileTab === tab.id
                      ? 'bg-indigo-600 text-white shadow'
                      : 'text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {/* Code Viewer View */}
          <div className="flex-1 overflow-y-auto p-4 bg-zinc-950 text-indigo-200 font-mono text-[10.5px] leading-relaxed relative scrollbar-thin">
            <pre className="whitespace-pre">{fileContents[activeFileTab]}</pre>
          </div>

          {/* Action Footer */}
          <div className="px-4 py-3 bg-zinc-90 w-auto/80 border-t border-zinc-800 flex items-center justify-between">
            <span className="text-[10px] font-mono text-zinc-500">YAML/REGO conformant. Continuous audit compliant.</span>
            <div className="flex gap-2">
              <button
                onClick={() => handleCopyCode(fileContents[activeFileTab], activeFileTab)}
                className="p-1 px-3 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 border border-zinc-700 rounded text-xs font-mono font-bold transition flex items-center gap-1"
              >
                <Copy className="w-3.5 h-3.5" />
                {copiedFileKey === activeFileTab ? 'Copied!' : 'Copy Code'}
              </button>
              <button
                onClick={() => {
                  const ext = activeFileTab === 'namespace' || activeFileTab === 'gatekeeper' ? 'yaml' : activeFileTab === 'admissionTest' ? 'rego' : 'tla';
                  const element = document.createElement("a");
                  const file = new Blob([fileContents[activeFileTab]], {type: 'text/plain'});
                  element.href = URL.createObjectURL(file);
                  element.download = `CEE_ZeroTrust_${activeFileTab}.${ext}`;
                  document.body.appendChild(element);
                  element.click();
                }}
                className="p-1 px-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded text-xs font-mono font-bold transition flex items-center gap-1"
              >
                <Download className="w-3.5 h-3.5" />
                Download Files
              </button>
            </div>
          </div>
        </div>

        {/* Verifier API Interactive Simulation Panel */}
        <div className="bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden flex flex-col h-[580px] shadow-xl">
          <div className="px-4 py-3 bg-zinc-90 w-auto flex flex-wrap items-center justify-between border-b border-zinc-800 gap-2">
            <span className="text-xs font-mono font-bold text-zinc-300 uppercase tracking-wide flex items-center gap-1.5">
              <Terminal className="w-4 h-4 text-emerald-400" />
              Federated ZK-Verifier API Sandbox
            </span>
            <div className="flex bg-zinc-950 p-0.5 rounded border border-zinc-800">
              <button
                onClick={() => setApiEndpoint('verifyProof')}
                className={`px-2 py-1 text-[10px] font-semibold rounded-md transition-all ${
                  apiEndpoint === 'verifyProof'
                    ? 'bg-emerald-600 text-white shadow'
                    : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                POST /verify-proof
              </button>
              <button
                onClick={() => setApiEndpoint('getAttestation')}
                className={`px-2 py-1 text-[10px] font-semibold rounded-md transition-all ${
                  apiEndpoint === 'getAttestation'
                    ? 'bg-emerald-600 text-white shadow'
                    : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                GET /attestation
              </button>
            </div>
          </div>

          {/* Interactive Split Body Request/Response */}
          <div className="flex-1 grid grid-rows-2 divide-y divide-zinc-800">
            {/* Request Panel */}
            <div className="flex flex-col overflow-hidden bg-zinc-950/60 p-4">
              <span className="text-[10px] font-mono font-extrabold uppercase tracking-widest text-zinc-500 mb-2 block">
                ZKP / ATTESTATION REQUEST BODY JSON
              </span>
              <textarea
                value={requestPayload}
                onChange={(e) => setRequestPayload(e.target.value)}
                className="flex-1 bg-transparent font-mono text-[10px] text-emerald-300 border-none outline-none resize-none leading-relaxed select-all block py-1 w-full"
              />
            </div>

            {/* Response Panel */}
            <div className="flex flex-col overflow-hidden bg-zinc-950/90 p-4 relative">
              <span className="text-[10px] font-mono font-extrabold uppercase tracking-widest text-zinc-500 mb-2 block">
                REGULATOR VERIFIER API RESPONSE METRICS
              </span>
              <div className="flex-1 font-mono text-[10.5px] text-indigo-300 overflow-y-auto whitespace-pre leading-relaxed select-all py-1 scrollbar-thin">
                {responsePayload}
              </div>
              {loadingApi && (
                <div className="absolute inset-0 bg-black/60 flex items-center justify-center text-xs font-mono text-zinc-300 gap-2">
                  <span className="w-4 h-4 border-2 border-emerald-400 border-t-transparent rounded-full animate-spin" />
                  Invoking Cryptographic Prover Hooks...
                </div>
              )}
            </div>
          </div>

          {/* Action Trigger Area */}
          <div className="px-4 py-3 bg-zinc-90 w-auto/80 border-t border-zinc-800 flex items-center justify-between">
            <span className="text-[9.5px] font-mono text-zinc-500">Supports zk-SNARK verifiers (Groth16 / Circom v2).</span>
            <button
              onClick={handleRunApiCall}
              disabled={loadingApi}
              className="py-1.5 px-4 bg-emerald-600 hover:bg-emerald-700 text-white rounded text-xs font-bold transition flex items-center gap-1.5 shadow"
            >
              <Send className="w-3.5 h-3.5" />
              Execute API Verify Mock
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}

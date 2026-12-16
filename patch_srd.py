import re

with open("src/components/SystemicRiskDashboard.tsx", "r") as f:
    content = f.read()

# Add types to activeTab state
type_search = "const [activeTab, setActiveTab] = useState<'telemetry' | 'roadmap' | 'governance' | 'workflow' | 'zkp' | 'agi-containment'>('telemetry');"
type_replace = "const [activeTab, setActiveTab] = useState<'telemetry' | 'roadmap' | 'governance' | 'workflow' | 'zkp' | 'agi-containment' | 'rag-governance' | 'grc-audit' | 'multi-platform'>('telemetry');"
content = content.replace(type_search, type_replace)

# Add buttons to sidebar
btn_target = "<div className=\"text-[10px] font-bold text-zinc-500 uppercase tracking-wider mt-6 mb-2 px-2\">Roadmaps & Documents</div>"
new_buttons = """          <div className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider mt-6 mb-2 px-2">Advanced Systems</div>
          <button onClick={() => setActiveTab('rag-governance')} className={`text-left px-3 py-2 rounded-lg text-sm font-medium transition-colors ${activeTab === 'rag-governance' ? 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20' : 'text-zinc-400 hover:bg-zinc-900'}`}>High-Assurance RAG</button>
          <button onClick={() => setActiveTab('grc-audit')} className={`text-left px-3 py-2 rounded-lg text-sm font-medium transition-colors ${activeTab === 'grc-audit' ? 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20' : 'text-zinc-400 hover:bg-zinc-900'}`}>Automated GRC Scanning</button>
          <button onClick={() => setActiveTab('multi-platform')} className={`text-left px-3 py-2 rounded-lg text-sm font-medium transition-colors ${activeTab === 'multi-platform' ? 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20' : 'text-zinc-400 hover:bg-zinc-900'}`}>Multi-Platform Architecture</button>
"""
if "Advanced Systems" not in content:
    content = content.replace(btn_target, new_buttons + "\n" + btn_target)

# Add sections
sections = """
          {activeTab === 'rag-governance' && (
            <div className="max-w-4xl prose prose-invert prose-indigo">
              <h2>High-Assurance RAG Governance & Systems</h2>
              <p>Roadmap for implementing robust, verifiable Retrieval-Augmented Generation.</p>
              <h3>Knowledge Base Integrity</h3>
              <ul>
                <li><strong>Source Provenance:</strong> Cryptographically signing embeddings and source documents to ensure chain-of-custody.</li>
                <li><strong>Access Control:</strong> Implementing ABAC (Attribute-Based Access Control) at the vector database level to prevent data leakage across authorization boundaries.</li>
              </ul>
              <h3>Generation Governance</h3>
              <ul>
                <li><strong>Citation Verifiability:</strong> Mandatory grounding checks using a secondary "judge" model to prevent hallucinations.</li>
                <li><strong>Semantic Firewalls:</strong> Pre-retrieval query filtering and post-generation output sanitization against PII and toxic content.</li>
              </ul>
            </div>
          )}

          {activeTab === 'grc-audit' && (
            <div className="max-w-4xl prose prose-invert prose-indigo">
              <h2>Automated GRC Audit Scanning</h2>
              <p>Framework for continuous, machine-readable Governance, Risk, and Compliance.</p>
              <h3>NIST AI RMF & ISO 42001 Alignment</h3>
              <ul>
                <li><strong>Continuous Scanning:</strong> Telemetry sidecars deployed via Kubernetes DaemonSets to monitor model drift and map to specific NIST/ISO controls.</li>
                <li><strong>OSCAL Integration:</strong> Generating daily Open Security Controls Assessment Language (OSCAL) artifacts for automated auditor consumption.</li>
                <li><strong>EU AI Act Alignment:</strong> High-risk system conformity assessments tracking, human-in-the-loop (HITL) logging, and bias monitoring dashboards.</li>
              </ul>
            </div>
          )}

          {activeTab === 'multi-platform' && (
            <div className="max-w-4xl prose prose-invert prose-indigo">
              <h2>Multi-Platform Architecture: Kotlin Compose & React</h2>
              <p>Systemic Risk telemetry dashboards across Web and Mobile.</p>
              <h3>Kotlin Compose (Android/Desktop)</h3>
              <ul>
                <li><strong>Native Performance:</strong> Utilizing Compose for high-frequency telemetry rendering and native push notifications.</li>
                <li><strong>Shared Logic:</strong> Kotlin Multiplatform (KMP) for shared cryptographic verification and WORM audit validation logic between Android and iOS.</li>
              </ul>
              <h3>React/TypeScript (Web)</h3>
              <ul>
                <li><strong>Secure Visualizations:</strong> D3.js and Recharts for interactive G-SRI and C-SRI indices.</li>
                <li><strong>Web APIs:</strong> Leveraging Web Crypto for secure JSON/PDF signing, Web Audio for p(doom) alerts, and Web Speech for the ActionSimulator.</li>
              </ul>
            </div>
          )}
"""
content = content.replace("        </div>\n      </div>", sections + "\n        </div>\n      </div>")

with open("src/components/SystemicRiskDashboard.tsx", "w") as f:
    f.write(content)

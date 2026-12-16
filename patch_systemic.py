with open('src/components/SystemicRiskDashboard.tsx', 'r') as f:
    content = f.read()

import re

# We need to add the import for PqcWormLoggerModule
# Find the last import and append it
if "import PqcWormLoggerModule from './PqcWormLoggerModule';" not in content:
    import_idx = content.rfind("import ")
    end_of_imports_idx = content.find("\n", import_idx)
    content = content[:end_of_imports_idx] + "\nimport PqcWormLoggerModule from './PqcWormLoggerModule';" + content[end_of_imports_idx:]

# Replace the ZKP block
old_zkp = """          {activeTab === 'zkp' && (
            <div className="max-w-4xl prose prose-invert prose-indigo">
              <h2>Zero-Knowledge Proofs & WORM Logging</h2>
              <p>Implementation roadmap for <code>pqc_worm_logger.py</code> onto AWS S3 Object Lock.</p>
              <h3>Architecture</h3>
              <ul>
                <li><strong>AWS S3 Object Lock:</strong> Configured in Compliance mode. Data cannot be deleted or overwritten for the retention period.</li>
                <li><strong>pqc_worm_logger.py:</strong> A Python daemon utilizing Post-Quantum Cryptography (e.g., CRYSTALS-Dilithium) to sign system telemetry and AI decisions before pushing to S3.</li>
                <li><strong>ZKP Integration:</strong> Using zk-SNARKs to prove a model's inference adhered to constitutional constraints without revealing the proprietary weights or the raw PII data.</li>
              </ul>
              <h3>Monitoring & Alerting</h3>
              <p>CloudWatch alarms on S3 bucket policies. Lambda triggers validating PQC signatures on <code>ObjectCreated</code> events. Integration with PagerDuty for cryptographic verification failures.</p>
            </div>
          )}"""

new_zkp = """          {activeTab === 'zkp' && (
            <div className="max-w-5xl mx-auto space-y-6">
              <PqcWormLoggerModule />
            </div>
          )}"""

content = content.replace(old_zkp, new_zkp)

with open('src/components/SystemicRiskDashboard.tsx', 'w') as f:
    f.write(content)

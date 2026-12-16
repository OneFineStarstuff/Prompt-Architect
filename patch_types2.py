import re

with open('src/types.ts', 'r') as f:
    content = f.read()

# Replace ToastMessage
content = re.sub(
    r'export type ToastMessage = \{.*?^\};' ,
    "export type ToastMessage = { id: string; message: string; type: 'success' | 'error' | 'warning' | 'info'; };",
    content,
    flags=re.MULTILINE | re.DOTALL
)

# Replace Metric
content = re.sub(
    r'export interface Metric \{.*?^\}' ,
    "export interface Metric { name: string; value: number; change: string; status: 'NOMINAL' | 'ELEVATED' | 'DEGRADED'; threshold: string; }",
    content,
    flags=re.MULTILINE | re.DOTALL
)

# Replace RecommendedAction
content = re.sub(
    r'export interface RecommendedAction \{.*?^\}' ,
    "export interface RecommendedAction { id: string; priority: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW'; text: string; assignee: string; }",
    content,
    flags=re.MULTILINE | re.DOTALL
)

# Replace GIENDomain
content = re.sub(
    r'export interface GIENDomain \{.*?^\}' ,
    "export interface GIENDomain { id: string; name: string; status: 'NOMINAL' | 'ELEVATED' | 'DEGRADED'; lastVerified: string; sparkline: number[]; }",
    content,
    flags=re.MULTILINE | re.DOTALL
)

with open('src/types.ts', 'w') as f:
    f.write(content)

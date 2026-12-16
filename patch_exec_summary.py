with open('src/types.ts', 'r') as f:
    content = f.read()

content = content.replace(
    "export interface GIENDomain { id: string; name: string; status: 'NOMINAL' | 'ELEVATED' | 'DEGRADED'; lastVerified: string; sparkline: number[]; }",
    "export interface GIENDomain { id: string; name: string; status: 'NOMINAL' | 'ELEVATED' | 'DEGRADED'; lastVerified: string; sparkline: number[]; dependencies?: string[]; }"
)

with open('src/types.ts', 'w') as f:
    f.write(content)

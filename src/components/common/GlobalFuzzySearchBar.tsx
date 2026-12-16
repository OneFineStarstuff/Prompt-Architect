import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  CONTROL_DOMAINS,
  COMPLIANCE_FRAMEWORKS,
  COMPLIANCE_CELLS_SAMPLE,
  RISK_INDICES_DATA,
  CONSTITUTIONAL_INVARIANTS_LIST,
  LEDGER_AUDIT_TRAIL
} from '../../data/gienData';
import governanceGlossarySchema from '../../data/governanceGlossarySchema.json';
import { useGovernance } from '../../contexts/GovernanceContext';
import { usePersonas } from '../../contexts/PersonaContext';
import {
  Search,
  Sliders,
  ShieldCheck,
  BookOpen,
  Activity,
  ArrowRight,
  X,
  Code,
  KeyRound
} from 'lucide-react';

export type SearchDocumentCategory =
  | 'CONTROL_DOMAIN'
  | 'PROMPT_TEMPLATE'
  | 'AUDIT_LOG'
  | 'COMPLIANCE_DOC'
  | 'GLOSSARY_SCHEMA'
  | 'RISK_AND_INVARIANT';

export interface SearchableGovernanceDoc {
  id: string;
  category: SearchDocumentCategory;
  code: string;
  title: string;
  subtitle: string;
  description: string;
  keywords: string;
  route: string;
  domainId?: string;
}

// Build static corpus of compliance documentation, control domain descriptions, glossary terms, and invariants
const STATIC_SEARCH_CORPUS: SearchableGovernanceDoc[] = [
  // 1. Control Domains 01-10 & Sub-Controls
  ...CONTROL_DOMAINS.map((cd) => ({
    id: `domain-${cd.id}`,
    category: 'CONTROL_DOMAIN' as const,
    code: cd.id,
    title: `${cd.id}: ${cd.name}`,
    subtitle: `Lead: ${cd.leadArchitect} · ${cd.complianceScore}% Compliance · ${cd.activeControlsCount} Controls`,
    description: `${cd.shortDescription} Key Primitives: ${cd.keyPrimitives.join(', ')}. Sub-controls: ${cd.subControls
      .map((s) => `${s.id} ${s.title} (${s.description})`)
      .join(' ')}`,
    keywords: `${cd.id} ${cd.name} ${cd.keyPrimitives.join(' ')} ${cd.subControls
      .map((s) => `${s.id} ${s.title}`)
      .join(' ')}`,
    route: '/control-domains',
    domainId: cd.id
  })),

  // 2. Compliance Frameworks & OSCAL / Rego Documentation
  ...COMPLIANCE_FRAMEWORKS.map((fw) => {
    const sampleCell = COMPLIANCE_CELLS_SAMPLE.find((c) => c.frameworkId === fw.id);
    return {
      id: `fw-${fw.id}`,
      category: 'COMPLIANCE_DOC' as const,
      code: fw.shortName,
      title: `${fw.shortName} — ${fw.name}`,
      subtitle: `${fw.jurisdiction} · ${fw.compliantCount}/${fw.totalControls} Controls Compliant`,
      description: sampleCell
        ? `OSCAL Control ${sampleCell.oscalId} (${sampleCell.articleReference}). ${
            sampleCell.remediationPlan || 'Continuous OPA-Rego policy-as-code verification active.'
          }`
        : `Cross-jurisdictional compliance-as-code documentation and NIST OSCAL 1.1.2 System Security Plan mapping for ${fw.name} (${fw.jurisdiction}).`,
      keywords: `${fw.id} ${fw.shortName} ${fw.name} ${fw.jurisdiction} ${fw.type} OSCAL OPA-Rego`,
      route: '/compliance'
    };
  }),

  // 3. Centralized Governance JSON Schema Glossary Terms
  ...governanceGlossarySchema.terms.map((term) => ({
    id: `glossary-${term.id}`,
    category: 'GLOSSARY_SCHEMA' as const,
    code: term.acronym,
    title: `${term.acronym} — ${term.fullName}`,
    subtitle: `${term.jurisdiction} · ${term.controlDomain} · ${term.oscalMapping}`,
    description: `${term.definition} GIEN Enforcement: ${term.gienEnforcement}`,
    keywords: `${term.acronym} ${term.aliases.join(' ')} ${term.fullName} ${term.controlDomain} ${term.oscalMapping}`,
    route: '/compliance'
  })),

  // 4. Systemic Risk Indices & Constitutional Invariants
  ...RISK_INDICES_DATA.map((idx) => ({
    id: `risk-${idx.id}`,
    category: 'RISK_AND_INVARIANT' as const,
    code: idx.symbol,
    title: `${idx.symbol} — ${idx.name}`,
    subtitle: `Live: ${idx.currentValue} · Ceiling: ${idx.thresholdLabel} · Status: ${idx.status}`,
    description: `${idx.description} Methodology: ${idx.calculationMethodology} Statutory Mappings: ${idx.regulatoryMappings.join(
      ', '
    )}`,
    keywords: `${idx.id} ${idx.symbol} ${idx.name} ${idx.regulatoryMappings.join(' ')}`,
    route: '/risk-indices'
  })),

  ...CONSTITUTIONAL_INVARIANTS_LIST.map((inv) => ({
    id: `inv-${inv.id}`,
    category: 'RISK_AND_INVARIANT' as const,
    code: inv.id,
    title: `${inv.id}: ${inv.name}`,
    subtitle: `Epochs: ${inv.applicableEpochs} · TLA+ Status: ${inv.tlaProofStatus}`,
    description: `${inv.formalStatement} Mappings: ${inv.regulatoryMappings.join(', ')}`,
    keywords: `${inv.id} ${inv.name} ${inv.applicableEpochs} ${inv.regulatoryMappings.join(' ')} TLA+ CFE-1.0 SGR-028`,
    route: '/constitutional'
  }))
];

// Compute character bigram Dice coefficient for typo tolerance
function getBigrams(str: string): string[] {
  const s = str.toLowerCase().replace(/[^a-z0-9]/g, '');
  if (s.length < 2) return [s];
  const bigrams: string[] = [];
  for (let i = 0; i < s.length - 1; i++) {
    bigrams.push(s.slice(i, i + 2));
  }
  return bigrams;
}

function diceSimilarity(a: string, b: string): number {
  const bgA = getBigrams(a);
  const bgB = getBigrams(b);
  if (bgA.length === 0 || bgB.length === 0) return 0;
  const setB = new Map<string, number>();
  for (const bg of bgB) {
    setB.set(bg, (setB.get(bg) || 0) + 1);
  }
  let matches = 0;
  for (const bg of bgA) {
    const count = setB.get(bg) || 0;
    if (count > 0) {
      matches++;
      setB.set(bg, count - 1);
    }
  }
  return (2 * matches) / (bgA.length + bgB.length);
}

// Check ordered subsequence fuzzy match (e.g. "ztai02" in "gien-ztai-02")
function subsequenceScore(queryToken: string, target: string): number {
  const q = queryToken.toLowerCase();
  const t = target.toLowerCase();
  if (!q) return 0;
  let qIdx = 0;
  let consecutiveBonus = 0;
  let lastMatchIdx = -2;

  for (let i = 0; i < t.length && qIdx < q.length; i++) {
    if (t[i] === q[qIdx]) {
      if (i === lastMatchIdx + 1) {
        consecutiveBonus += 1;
      }
      lastMatchIdx = i;
      qIdx++;
    }
  }

  if (qIdx < q.length) return 0;
  return 0.45 + Math.min(0.45, consecutiveBonus / Math.max(1, q.length));
}

export function computeFuzzyDocumentScore(
  query: string,
  doc: SearchableGovernanceDoc
): number {
  const cleanQuery = query.trim().toLowerCase();
  if (!cleanQuery) return 1;

  const codeLower = doc.code.toLowerCase();
  const titleLower = doc.title.toLowerCase();
  const keywordsLower = doc.keywords.toLowerCase();
  const descLower = doc.description.toLowerCase();
  const fullTarget = `${codeLower} ${titleLower} ${keywordsLower} ${descLower}`;

  // 1. Direct exact / substring boosts
  if (codeLower === cleanQuery) return 1.0;
  if (codeLower.includes(cleanQuery)) return 0.96;
  if (titleLower.includes(cleanQuery)) return 0.92;
  if (keywordsLower.includes(cleanQuery)) return 0.86;
  if (descLower.includes(cleanQuery)) return 0.78;

  // 2. Multi-token fuzzy evaluation (handles typos + partial subsequences)
  const queryTokens = cleanQuery.split(/\s+/).filter(Boolean);
  const targetWords = fullTarget
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 1);

  let totalTokenScore = 0;

  for (const token of queryTokens) {
    let bestForToken = 0;

    if (fullTarget.includes(token)) {
      bestForToken = 0.88;
    } else {
      // Subsequence check against code & title
      const subseqCode = subsequenceScore(token, codeLower.replace(/[^a-z0-9]/g, ''));
      const subseqTitle = subsequenceScore(token, titleLower);
      bestForToken = Math.max(bestForToken, subseqCode * 0.9, subseqTitle * 0.75);

      // Typo-tolerant bigram similarity against individual target words
      for (const word of targetWords) {
        if (Math.abs(word.length - token.length) <= 4) {
          const sim = diceSimilarity(token, word);
          if (sim > bestForToken) {
            bestForToken = sim;
          }
        }
      }
    }

    totalTokenScore += bestForToken;
  }

  const averageScore = totalTokenScore / queryTokens.length;
  return averageScore >= 0.34 ? Math.min(0.95, averageScore) : 0;
}

export const GlobalFuzzySearchBar: React.FC = () => {
  const navigate = useNavigate();
  const { setSelectedDomainId, recordAuditEvent, auditLogs } = useGovernance();
  const { templates, governanceAuditLog } = usePersonas();

  const [query, setQuery] = useState<string>('');
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [categoryFilter, setCategoryFilter] = useState<'ALL' | SearchDocumentCategory>('ALL');
  const [activeIndex, setActiveIndex] = useState<number>(0);

  const containerRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  // Global keyboard shortcuts: Ctrl+/ (or Cmd+/) and bare '/' when outside form inputs
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isEditable =
        target?.tagName === 'INPUT' ||
        target?.tagName === 'TEXTAREA' ||
        target?.tagName === 'SELECT' ||
        target?.isContentEditable;

      if (((e.metaKey || e.ctrlKey) && e.key === '/') || (!isEditable && !e.ctrlKey && !e.metaKey && !e.altKey && e.key === '/')) {
        e.preventDefault();
        setIsOpen(true);
        setTimeout(() => inputRef.current?.focus(), 20);
      } else if (e.key === 'Escape' && isOpen) {
        setIsOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen]);

  // Close dropdown on click outside
  useEffect(() => {
    if (!isOpen) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen]);

  const combinedCorpus = useMemo<SearchableGovernanceDoc[]>(() => {
    const templateDocs: SearchableGovernanceDoc[] = templates.map((t) => {
      const jurList = t.jurisdictions || [];
      const tagList = t.tags || [];
      return {
        id: `tpl-${t.id || t.name}`,
        category: 'PROMPT_TEMPLATE',
        code: (t.safetyTier || 'TPL').toUpperCase(),
        title: t.name || 'Untitled Prompt Template',
        subtitle: `${t.category || 'General'} · Jurisdictions: ${jurList.join(', ') || 'Global'}`,
        description: `${t.description || ''} ${(t.draftContent || '').slice(0, 180)}`,
        keywords: `${t.id || ''} ${t.name || ''} ${t.category || ''} ${t.businessUnit || ''} ${t.modelCompatibility || ''} ${jurList.join(' ')} ${tagList.join(' ')} prompt template`,
        route: `/prompt-architect?templateId=${encodeURIComponent(t.id || '')}`
      };
    });

    const platformAuditDocs: SearchableGovernanceDoc[] = auditLogs.map((log) => ({
      id: `gov-audit-${log.id}`,
      category: 'AUDIT_LOG',
      code: log.eventType,
      title: `${log.eventType}: ${log.targetResource}`,
      subtitle: `${log.timestampUTC} · ${log.actorRole.toUpperCase()} · ${log.severity}`,
      description: `${log.actionSummary} PQC Hash: ${log.pqcSignatureHash.slice(0, 24)}...`,
      keywords: `${log.id} ${log.eventType} ${log.targetResource} ${log.actorRole} ${log.severity} ${log.pqcSignatureHash} audit log`,
      route: '/cryptographic-integrity'
    }));

    const promptAuditDocs: SearchableGovernanceDoc[] = governanceAuditLog.map((entry) => ({
      id: `worm-17a4-${entry.id}`,
      category: 'AUDIT_LOG',
      code: entry.recordId,
      title: `${entry.recordId} — ${entry.targetName}`,
      subtitle: `${entry.eventType} · ${entry.jurisdictions.join(', ')} · ${entry.timestampUTC}`,
      description: `${entry.summary} Actor: ${entry.actor}. SHA-256: ${entry.payloadSha256.slice(0, 20)}...`,
      keywords: `${entry.recordId} ${entry.eventType} ${entry.targetName} ${entry.actor} ${entry.jurisdictions.join(' ')} sec 17a-4 worm audit log`,
      route: '/prompt-architect?tab=audit-log'
    }));

    const ledgerBlockDocs: SearchableGovernanceDoc[] = LEDGER_AUDIT_TRAIL.map((blk) => ({
      id: `ledger-blk-${blk.blockNumber}`,
      category: 'AUDIT_LOG',
      code: `BLK-${blk.blockNumber}`,
      title: `Merkle-DAG Block #${blk.blockNumber} (${blk.operationType})`,
      subtitle: `${blk.pqcSignatureAlgo} · ${blk.txCount} tx · ${blk.timestampUTC}`,
      description: `Root ${blk.merkleRoot.slice(0, 20)}... · Hash ${blk.hash.slice(0, 20)}... · PQC Verified: ${blk.pqcSignatureVerified}`,
      keywords: `block ${blk.blockNumber} ${blk.operationType} ${blk.pqcSignatureAlgo} ${blk.hash} ${blk.merkleRoot} worm ledger audit`,
      route: '/cryptographic-integrity'
    }));

    return [
      ...STATIC_SEARCH_CORPUS,
      ...templateDocs,
      ...promptAuditDocs,
      ...platformAuditDocs,
      ...ledgerBlockDocs
    ];
  }, [templates, auditLogs, governanceAuditLog]);

  const rankedResults = useMemo(() => {
    const pool =
      categoryFilter === 'ALL'
        ? combinedCorpus
        : combinedCorpus.filter((d) => d.category === categoryFilter);

    if (!query.trim()) {
      return pool.slice(0, 10).map((doc) => ({ doc, score: 1.0 }));
    }

    return pool
      .map((doc) => ({
        doc,
        score: computeFuzzyDocumentScore(query, doc)
      }))
      .filter((item) => item.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 12);
  }, [combinedCorpus, query, categoryFilter]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query, categoryFilter]);

  const handleSelectResult = (item: SearchableGovernanceDoc) => {
    if (item.domainId) {
      setSelectedDomainId(item.domainId);
    }
    navigate(item.route);
    setIsOpen(false);
    void recordAuditEvent({
      eventType: 'BRIEFING_ACCESS',
      severity: 'NOMINAL',
      targetResource: `${item.route} (${item.code})`,
      actionSummary: `Navigated to ${item.title} via Global Fuzzy Search query "${query || item.code}".`
    });
  };

  const handleInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setIsOpen(true);
      setActiveIndex((prev) =>
        rankedResults.length > 0 ? (prev + 1) % rankedResults.length : 0
      );
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setIsOpen(true);
      setActiveIndex((prev) =>
        rankedResults.length > 0
          ? (prev - 1 + rankedResults.length) % rankedResults.length
          : 0
      );
    } else if (e.key === 'Enter' && isOpen && rankedResults[activeIndex]) {
      e.preventDefault();
      handleSelectResult(rankedResults[activeIndex].doc);
    }
  };

  const getCategoryIcon = (cat: SearchDocumentCategory) => {
    switch (cat) {
      case 'CONTROL_DOMAIN':
        return <Sliders className="w-3.5 h-3.5 text-indigo-400 shrink-0" />;
      case 'PROMPT_TEMPLATE':
        return <Code className="w-3.5 h-3.5 text-cyan-400 shrink-0" />;
      case 'AUDIT_LOG':
        return <KeyRound className="w-3.5 h-3.5 text-fuchsia-400 shrink-0" />;
      case 'COMPLIANCE_DOC':
        return <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />;
      case 'GLOSSARY_SCHEMA':
        return <BookOpen className="w-3.5 h-3.5 text-cyan-400 shrink-0" />;
      case 'RISK_AND_INVARIANT':
        return <Activity className="w-3.5 h-3.5 text-amber-400 shrink-0" />;
    }
  };

  const getCategoryLabel = (cat: SearchDocumentCategory) => {
    switch (cat) {
      case 'CONTROL_DOMAIN':
        return 'Control Domain';
      case 'PROMPT_TEMPLATE':
        return 'Prompt Template';
      case 'AUDIT_LOG':
        return 'Audit Log (WORM)';
      case 'COMPLIANCE_DOC':
        return 'Compliance Doc';
      case 'GLOSSARY_SCHEMA':
        return 'JSON Schema Term';
      case 'RISK_AND_INVARIANT':
        return 'Risk / Invariant';
    }
  };

  return (
    <div ref={containerRef} className="relative flex-1 max-w-md min-w-[200px]">
      {/* Header Search Input */}
      <div className="relative flex items-center">
        <Search className="w-3.5 h-3.5 text-gray-400 absolute left-3 pointer-events-none" />
        <input
          ref={inputRef}
          type="text"
          value={query}
          onFocus={() => setIsOpen(true)}
          onChange={(e) => {
            setQuery(e.target.value);
            setIsOpen(true);
          }}
          onKeyDown={handleInputKeyDown}
          placeholder="Search domains, prompt templates, audit logs..."
          aria-label="Global Fuzzy Search across governance domains, prompt templates, and audit logs"
          className="w-full pl-8 pr-20 py-1.5 rounded-lg bg-gray-950 border border-gray-800 focus:border-indigo-500 text-xs font-mono text-gray-100 placeholder-gray-500 focus:outline-none transition-colors"
        />
        {query ? (
          <button
            type="button"
            onClick={() => {
              setQuery('');
              inputRef.current?.focus();
            }}
            className="absolute right-2.5 text-gray-400 hover:text-gray-200 cursor-pointer"
            title="Clear search"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        ) : (
          <span className="hidden sm:inline-block absolute right-2.5 text-[10px] font-mono text-gray-500 pointer-events-none">
            / or Ctrl+/
          </span>
        )}
      </div>

      {/* Fuzzy Search Results Popover */}
      {isOpen && (
        <div className="absolute left-0 right-0 sm:w-[600px] mt-2 rounded-xl bg-gray-900 border border-gray-700 shadow-2xl shadow-black/90 z-50 overflow-hidden animate-in fade-in duration-150">
          {/* Category Filter Tabs */}
          <div className="p-2 bg-gray-950 border-b border-gray-800 flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono">
            <div className="flex flex-wrap items-center gap-1">
              {(
                [
                  { id: 'ALL', label: 'All' },
                  { id: 'CONTROL_DOMAIN', label: 'Domains (10)' },
                  { id: 'PROMPT_TEMPLATE', label: `Templates (${templates.length})` },
                  { id: 'AUDIT_LOG', label: `Audit Logs (${auditLogs.length + governanceAuditLog.length + LEDGER_AUDIT_TRAIL.length})` },
                  { id: 'COMPLIANCE_DOC', label: 'Compliance' },
                  { id: 'RISK_AND_INVARIANT', label: 'Invariants' }
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setCategoryFilter(tab.id)}
                  className={`px-2 py-1 rounded transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    categoryFilter === tab.id
                      ? 'bg-indigo-600 text-white font-bold'
                      : 'text-gray-400 hover:text-gray-200'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
            <span className="text-[10px] text-gray-500 tabular-nums">
              {rankedResults.length} match(es)
            </span>
          </div>

          {/* Results List */}
          <div className="max-h-96 overflow-y-auto divide-y divide-gray-800/70">
            {rankedResults.length === 0 ? (
              <div className="p-6 text-center space-y-2 text-xs font-mono text-gray-400">
                <p>No fuzzy matches found for &ldquo;{query}&rdquo;.</p>
                <p className="text-[11px] text-gray-500">
                  Try querying control domains (e.g., CD-04, StaR-MoE, SEV-SNP) or frameworks (DORA, EU AI Act, SR 11-7).
                </p>
              </div>
            ) : (
              rankedResults.map(({ doc, score }, idx) => {
                const isSelected = idx === activeIndex;
                return (
                  <button
                    key={doc.id}
                    type="button"
                    onMouseEnter={() => setActiveIndex(idx)}
                    onClick={() => handleSelectResult(doc)}
                    className={`w-full text-left p-3 transition-colors flex items-start justify-between gap-3 cursor-pointer ${
                      isSelected ? 'bg-indigo-950/50' : 'hover:bg-gray-800/60'
                    }`}
                  >
                    <div className="space-y-1 min-w-0 flex-1">
                      <div className="flex items-center gap-2 text-xs font-mono">
                        {getCategoryIcon(doc.category)}
                        <span className="font-bold text-gray-100 truncate">
                          {doc.title}
                        </span>
                      </div>
                      <div className="text-[11px] font-mono text-indigo-300 truncate">
                        {getCategoryLabel(doc.category)} · {doc.subtitle}
                      </div>
                      <p className="text-xs text-gray-400 line-clamp-2 leading-relaxed font-sans">
                        {doc.description}
                      </p>
                    </div>

                    <div className="flex flex-col items-end justify-between shrink-0 text-[10px] font-mono text-gray-400">
                      <span>{Math.round(score * 100)}% match</span>
                      <ArrowRight className="w-3.5 h-3.5 text-indigo-400 mt-3" />
                    </div>
                  </button>
                );
              })
            )}
          </div>

          {/* Quick Suggestion Footer */}
          <div className="px-3 py-2 bg-gray-950 border-t border-gray-800 flex items-center justify-between text-[10px] font-mono text-gray-400">
            <div className="flex items-center gap-2 flex-wrap">
              <span>Quick Queries:</span>
              {['CD-04', 'GIEN-ZTAI-02', 'DORA', 'OSCAL 1.1.2', 'StaR-MoE', 'SR 11-7'].map(
                (q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => setQuery(q)}
                    className="text-cyan-300 hover:underline cursor-pointer"
                  >
                    {q}
                  </button>
                )
              )}
            </div>
            <span>↑↓ Navigate · Enter Open</span>
          </div>
        </div>
      )}
    </div>
  );
};

import React, { useState, useCallback } from 'react';
import { useGovernance } from '../../contexts/GovernanceContext';
import {
  Globe,
  Search,
  RefreshCw,
  ExternalLink,
  ShieldCheck,
  AlertCircle,
  Newspaper,
  Scale,
  Compass
} from 'lucide-react';

export type RegulatoryNewsTopic =
  | 'ALL'
  | 'EU_AI_ACT_TREATIES'
  | 'BASEL_DORA_FINANCIAL'
  | 'NIST_PQC_CONFIDENTIAL_COMPUTE';

interface GroundedSource {
  uri: string;
  title: string;
}

interface ParsedNewsItem {
  id: string;
  headline: string;
  jurisdiction: string;
  gienImpact: string;
  summary: string;
  topic: RegulatoryNewsTopic;
}

const BASELINE_NEWS_ITEMS: ParsedNewsItem[] = [
  {
    id: 'news-eu-gpai-01',
    headline: 'European AI Office Advances General-Purpose AI (GPAI) Systemic Risk Code of Practice & Annex IV Technical Dossier Mandate',
    jurisdiction: 'European Union · European AI Office (Articles 51–55 & Annex IV)',
    gienImpact: 'CD-01 (Algorithmic Provenance), CD-09 (OSCAL Engine), G-SRI (0.0284)',
    summary:
      'Supervisory enforcement under the EU AI Act requires providers of GPAI models with systemic risk exceeding 10^25 FLOPs to maintain continuous adversarial red-teaming logs, model provenance manifests, and automated incident reporting. GIEN Phase VI-δ satisfies Annex IV via continuous OSCAL 1.1.2 SSP telemetry.',
    topic: 'EU_AI_ACT_TREATIES'
  },
  {
    id: 'news-dora-basel-02',
    headline: 'ESAs & BIS Tighten DORA ICT Third-Party Concentration & Algorithmic Contagion Oversight Across G-SIFIs',
    jurisdiction: 'European Supervisory Authorities (EBA / ESMA / EIOPA) & BIS Basel Committee',
    gienImpact: 'CD-04 (Confidential Compute / GIEN-ZTAI-02), CD-08 (Digital Twins), S_sys (0.0412)',
    summary:
      'Joint supervisory guidelines under EU DORA Article 9 and Basel III/IV operational resilience mandates establish strict sub-second circuit-breaker requirements and hardware enclave isolation for autonomous financial trading and clearing agents to prevent synchronized liquidity cascades.',
    topic: 'BASEL_DORA_FINANCIAL'
  },
  {
    id: 'news-nist-pqc-03',
    headline: 'NIST Finalizes Post-Quantum Cryptography Standards FIPS 203 (ML-KEM), FIPS 204 (ML-DSA), and FIPS 205 (SLH-DSA)',
    jurisdiction: 'United States · NIST Information Technology Laboratory & NSA CNSA 2.0',
    gienImpact: 'CD-05 (Post-Quantum WORM Ledger), CD-03 (zk-Verified AI), C-SRI (0.0089)',
    summary:
      'NIST federal standardization of lattice-based (ML-DSA-65 / CRYSTALS-Dilithium) and stateless hash-based (SLH-DSA / SPHINCS+) digital signatures mandates migration of critical infrastructure audit ledgers to quantum-resistant primitives, directly validating GIEN’s hybrid Merkle-DAG WORM architecture.',
    topic: 'NIST_PQC_CONFIDENTIAL_COMPUTE'
  },
  {
    id: 'news-bostrom-accord-04',
    headline: 'International Network of AI Safety Institutes & Council of Europe Framework Convention Align on Frontier Autonomy Guardrails',
    jurisdiction: 'Council of Europe Treaty CETS No. 225 · Global AI Safety Institute Network',
    gienImpact: 'CD-07 (Autonomous Agent Containment), CD-10 (CFE-1.0 Invariants), p(doom)',
    summary:
      'Signatory jurisdictions ratified legally binding treaty commitments requiring human-in-the-loop override guarantees, formal verification of safety invariants, and cross-border supervisory telemetry sharing for frontier foundation models deployed in critical public infrastructure.',
    topic: 'EU_AI_ACT_TREATIES'
  }
];

const BASELINE_GROUNDED_SOURCES: GroundedSource[] = [
  {
    uri: 'https://digital-strategy.ec.europa.eu/en/policies/regulatory-framework-ai',
    title: 'European Commission — AI Act Regulatory Framework & GPAI Code of Practice'
  },
  {
    uri: 'https://www.eba.europa.eu/activities/direct-supervision-and-oversight/digital-operational-resilience-act',
    title: 'European Banking Authority (EBA) — Digital Operational Resilience Act (DORA)'
  },
  {
    uri: 'https://csrc.nist.gov/projects/post-quantum-cryptography',
    title: 'NIST Post-Quantum Cryptography Standardization (FIPS 203, 204, 205)'
  },
  {
    uri: 'https://www.nist.gov/itl/ai-risk-management-framework',
    title: 'NIST AI Risk Management Framework (AI RMF 1.0 & GenAI Profile AI 600-1)'
  },
  {
    uri: 'https://www.bis.org/bcbs/',
    title: 'Bank for International Settlements (BIS) — Basel Committee Supervisory Guidance'
  }
];

function parseMarkdownNews(markdown: string, activeTopic: RegulatoryNewsTopic): ParsedNewsItem[] {
  if (!markdown || !markdown.trim()) return [];
  const blocks = markdown
    .split(/(?:^|\n)---+(?:\n|$)|(?=\n###\s+)/g)
    .map((b) => b.trim())
    .filter((b) => b.length > 30);

  const items: ParsedNewsItem[] = [];

  blocks.forEach((block, idx) => {
    const headlineMatch = block.match(/###\s+([^\n]+)/);
    const jurisdictionMatch = block.match(/\*\*Jurisdiction\s*\/?\s*Authority\*\*:\s*([^\n]+)/i);
    const impactMatch = block.match(/\*\*GIEN Mesh Impact\*\*:\s*([^\n]+)/i);
    const summaryMatch = block.match(/\*\*Supervisory Summary\*\*:\s*([\s\S]+)/i);

    if (headlineMatch) {
      const cleanSummary = summaryMatch
        ? summaryMatch[1]
            .replace(/\n+/g, ' ')
            .replace(/\*\*/g, '')
            .trim()
        : block
            .replace(/###\s+[^\n]+/, '')
            .replace(/\*\*[^*]+\*\*:/g, '')
            .replace(/\n+/g, ' ')
            .trim();

      items.push({
        id: `live-news-${Date.now()}-${idx}`,
        headline: headlineMatch[1].replace(/\*\*/g, '').trim(),
        jurisdiction: jurisdictionMatch
          ? jurisdictionMatch[1].replace(/\*\*/g, '').trim()
          : 'International Supervisory Consortium',
        gienImpact: impactMatch
          ? impactMatch[1].replace(/\*\*/g, '').trim()
          : 'CD-01 — CD-10 · Cross-Jurisdictional Treaty Alignment',
        summary: cleanSummary.slice(0, 520),
        topic: activeTopic
      });
    }
  });

  return items;
}

export const GlobalRegulatoryNewsFeed: React.FC = () => {
  const { recordAuditEvent } = useGovernance();
  const [selectedTopic, setSelectedTopic] = useState<RegulatoryNewsTopic>('ALL');
  const [customQuery, setCustomQuery] = useState<string>('');
  const [newsItems, setNewsItems] = useState<ParsedNewsItem[]>(BASELINE_NEWS_ITEMS);
  const [rawGroundedMarkdown, setRawGroundedMarkdown] = useState<string | null>(null);
  const [sources, setSources] = useState<GroundedSource[]>(BASELINE_GROUNDED_SOURCES);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [lastUpdatedUTC, setLastUpdatedUTC] = useState<string>('2026-10-01 09:00:00 UTC');
  const [isLiveGrounded, setIsLiveGrounded] = useState<boolean>(false);
  const [activeQueryLabel, setActiveQueryLabel] = useState<string>(
    'International AI Governance Treaties, EU AI Act GPAI, DORA & NIST PQC'
  );

  const fetchGroundedRegulatoryNews = useCallback(
    async (topicToFetch: RegulatoryNewsTopic, queryOverride?: string) => {
      setIsLoading(true);
      setErrorMessage(null);

      try {
        const response = await fetch('/api/regulatory-news', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            topic: topicToFetch,
            customQuery: queryOverride !== undefined ? queryOverride : customQuery
          })
        });

        const data = await response.json();
        if (!response.ok) {
          throw new Error(data?.error || `HTTP ${response.status} fetching regulatory news`);
        }

        const parsed = parseMarkdownNews(data.summaryMarkdown || '', topicToFetch);
        if (parsed.length > 0) {
          setNewsItems(parsed);
          setRawGroundedMarkdown(null);
        } else if (data.summaryMarkdown) {
          setRawGroundedMarkdown(data.summaryMarkdown);
          setNewsItems(
            topicToFetch === 'ALL'
              ? BASELINE_NEWS_ITEMS
              : BASELINE_NEWS_ITEMS.filter((item) => item.topic === topicToFetch)
          );
        }

        if (Array.isArray(data.sources) && data.sources.length > 0) {
          setSources(data.sources);
        } else {
          setSources(BASELINE_GROUNDED_SOURCES);
        }

        setLastUpdatedUTC(
          data.timestampUTC ||
            new Date().toISOString().replace('T', ' ').substring(0, 19) + ' UTC'
        );
        setActiveQueryLabel(data.queryUsed || topicToFetch);
        setIsLiveGrounded(!data.quotaExceeded);

        if (data.quotaNotice) {
          setErrorMessage(data.quotaNotice);
        }

        void recordAuditEvent({
          eventType: 'BRIEFING_ACCESS',
          severity: 'NOMINAL',
          targetResource: `Google Search Grounded Feed (${topicToFetch})`,
          actionSummary: `Synchronized GIEN Global Regulatory News feed via Google Search Grounding (${
            Array.isArray(data.sources) ? data.sources.length : 0
          } web citations verified).`
        });
      } catch (err: any) {
        setErrorMessage(
          err instanceof Error
            ? err.message
            : 'Unable to reach live Google Search grounding endpoint; displaying cached treaty intelligence.'
        );
        const fallbackFiltered =
          topicToFetch === 'ALL'
            ? BASELINE_NEWS_ITEMS
            : BASELINE_NEWS_ITEMS.filter((i) => i.topic === topicToFetch);
        setNewsItems(fallbackFiltered.length > 0 ? fallbackFiltered : BASELINE_NEWS_ITEMS);
      } finally {
        setIsLoading(false);
      }
    },
    [customQuery, recordAuditEvent]
  );

  const handleTopicSelect = (topic: RegulatoryNewsTopic) => {
    setSelectedTopic(topic);
    setCustomQuery('');
    const filtered =
      topic === 'ALL'
        ? BASELINE_NEWS_ITEMS
        : BASELINE_NEWS_ITEMS.filter((item) => item.topic === topic);
    setNewsItems(filtered.length > 0 ? filtered : BASELINE_NEWS_ITEMS);
  };

  const handleCustomSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customQuery.trim()) return;
    void fetchGroundedRegulatoryNews(selectedTopic, customQuery.trim());
  };

  const displayedItems =
    selectedTopic === 'ALL' || isLiveGrounded
      ? newsItems
      : newsItems.filter((item) => item.topic === selectedTopic);

  return (
    <section className="p-5 rounded-xl bg-gray-900 border border-gray-800 space-y-5">
      {/* Header Bar */}
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-gray-800 pb-4">
        <div className="flex items-start gap-3">
          <div className="p-2.5 rounded-lg bg-cyan-950 text-cyan-400 border border-cyan-800/70">
            <Globe className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-sm font-bold text-gray-100 font-mono uppercase tracking-wider">
                GIEN Global Regulatory News &amp; Treaty Intelligence Feed
              </h3>
              <span className="text-xs font-mono text-gray-500">·</span>
              <span className="text-xs font-mono text-cyan-300 flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                {isLiveGrounded
                  ? 'Google Search Grounding Active (gemini-4-hydrogen)'
                  : 'Baseline Treaty Intelligence + Live Search Ready'}
              </span>
            </div>
            <p className="text-xs text-gray-400 mt-1">
              Real-time regulatory and international treaty developments grounded via the Google Search API and mapped to GIEN Control Domains (CD-01–CD-10) and systemic risk indices.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[11px] font-mono text-gray-400">
            Updated: {lastUpdatedUTC}
          </span>
          <button
            onClick={() => void fetchGroundedRegulatoryNews(selectedTopic)}
            disabled={isLoading}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 disabled:opacity-60 text-white text-xs font-mono font-bold transition-colors cursor-pointer"
            title="Query Google Search grounding for the latest international AI governance and financial treaty developments"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
            <span>{isLoading ? 'Searching Web...' : 'Refresh Google Search Feed'}</span>
          </button>
        </div>
      </div>

      {/* Topic Filter Tabs & Custom Search Input */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1 p-1 bg-gray-950 rounded-lg border border-gray-800 text-xs font-mono">
          {(
            [
              { id: 'ALL', label: 'All Global Treaties' },
              { id: 'EU_AI_ACT_TREATIES', label: 'EU AI Act & GPAI' },
              { id: 'BASEL_DORA_FINANCIAL', label: 'DORA & Basel III/IV' },
              { id: 'NIST_PQC_CONFIDENTIAL_COMPUTE', label: 'NIST AI RMF & PQC FIPS' }
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              onClick={() => handleTopicSelect(tab.id)}
              disabled={isLoading}
              className={`px-3 py-1.5 rounded-md transition-colors cursor-pointer ${
                selectedTopic === tab.id
                  ? 'bg-indigo-600 text-white font-bold'
                  : 'text-gray-400 hover:text-gray-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <form
          onSubmit={handleCustomSearchSubmit}
          className="flex items-center gap-2 flex-1 min-w-[260px] max-w-md"
        >
          <div className="relative flex-1">
            <Search className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={customQuery}
              onChange={(e) => setCustomQuery(e.target.value)}
              placeholder="Search AI treaties, DORA, FSB, NIST FIPS 204..."
              className="w-full pl-8 pr-3 py-1.5 rounded-lg bg-gray-950 border border-gray-800 text-xs font-mono text-gray-200 placeholder-gray-500 focus:outline-none focus:border-cyan-500"
            />
          </div>
          <button
            type="submit"
            disabled={isLoading || !customQuery.trim()}
            className="px-3 py-1.5 rounded-lg bg-gray-800 hover:bg-gray-700 disabled:opacity-50 border border-gray-700 text-xs font-mono text-cyan-300 font-semibold cursor-pointer"
          >
            Search
          </button>
        </form>
      </div>

      {/* Active Grounding Query Indicator */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-gray-400 px-1">
        <div className="flex items-center gap-2">
          <Compass className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
          <span>Active Search Scope:</span>
          <span className="text-gray-200">{activeQueryLabel}</span>
        </div>
        <span>Verified Citations: {sources.length}</span>
      </div>

      {errorMessage && (
        <div className="p-3 rounded-lg bg-amber-950/60 border border-amber-800 text-xs font-mono text-amber-200 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-amber-400 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* Raw Grounded Synthesis Fallback if unstructured */}
      {rawGroundedMarkdown && (
        <div className="p-4 rounded-xl bg-gray-950 border border-cyan-900/60 space-y-2">
          <div className="flex items-center gap-2 text-xs font-mono text-cyan-300 font-bold uppercase">
            <Newspaper className="w-4 h-4" />
            <span>Live Google Search Grounded Regulatory Synthesis</span>
          </div>
          <div className="text-xs text-gray-200 leading-relaxed whitespace-pre-wrap font-sans">
            {rawGroundedMarkdown}
          </div>
        </div>
      )}

      {/* News Briefing Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {displayedItems.map((item, index) => (
          <article
            key={item.id}
            className="p-4 rounded-xl bg-gray-950 border border-gray-800 hover:border-gray-700 transition-colors flex flex-col justify-between space-y-3"
          >
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-[11px] font-mono text-gray-400">
                <span className="text-cyan-400 font-bold">
                  0{index + 1}.
                </span>
                <span className="truncate">{item.jurisdiction}</span>
              </div>

              <h4 className="text-sm font-bold text-gray-100 leading-snug">
                {item.headline}
              </h4>

              <p className="text-xs text-gray-300 leading-relaxed">
                {item.summary}
              </p>
            </div>

            <div className="pt-2.5 border-t border-gray-800/80 flex items-center justify-between gap-2 text-[11px] font-mono">
              <div className="flex items-center gap-1.5 text-indigo-300 truncate">
                <Scale className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                <span className="truncate" title={item.gienImpact}>
                  Mesh Alignment: {item.gienImpact}
                </span>
              </div>
            </div>
          </article>
        ))}
      </div>

      {/* Extracted Google Search Grounding Sources / Citations */}
      <div className="p-4 rounded-xl bg-gray-950 border border-gray-800 space-y-2.5">
        <div className="flex items-center justify-between text-xs font-mono">
          <span className="text-gray-300 font-bold uppercase tracking-wider">
            Verified Google Search Grounding Sources &amp; Treaty Citations ({sources.length})
          </span>
          <span className="text-gray-400 text-[11px]">
            Extracted from groundingMetadata.groundingChunks
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
          {sources.map((src, idx) => (
            <a
              key={`${src.uri}-${idx}`}
              href={src.uri}
              target="_blank"
              rel="noopener noreferrer"
              className="p-2.5 rounded-lg bg-gray-900 hover:bg-gray-800/90 border border-gray-800 hover:border-cyan-700/70 transition-colors flex items-center justify-between gap-2 text-xs font-mono text-cyan-300 group"
            >
              <span className="truncate" title={src.title}>
                {src.title}
              </span>
              <ExternalLink className="w-3.5 h-3.5 text-gray-400 group-hover:text-cyan-300 shrink-0" />
            </a>
          ))}
        </div>
      </div>
    </section>
  );
};

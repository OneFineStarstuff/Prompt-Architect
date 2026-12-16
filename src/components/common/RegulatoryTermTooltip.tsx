import React, { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import governanceGlossarySchema from '../../data/governanceGlossarySchema.json';
import { lookupRegulatoryAcronym } from '../../data/regulatoryDictionary';
import { BookOpen, ShieldCheck, Scale, Cpu } from 'lucide-react';

export interface GovernanceSchemaTerm {
  id: string;
  acronym: string;
  aliases: string[];
  fullName: string;
  jurisdiction: string;
  category: string;
  oscalMapping: string;
  controlDomain: string;
  definition: string;
  gienEnforcement: string;
}

const SCHEMA_TERMS: GovernanceSchemaTerm[] = governanceGlossarySchema.terms;

export function resolveGovernanceTerm(query: string): GovernanceSchemaTerm | undefined {
  const clean = query.trim().toLowerCase();
  if (!clean) return undefined;

  const exactMatch = SCHEMA_TERMS.find(
    (t) =>
      t.id.toLowerCase() === clean ||
      t.acronym.toLowerCase() === clean ||
      t.aliases.some((a) => a.toLowerCase() === clean)
  );
  if (exactMatch) return exactMatch;

  const partialMatch = SCHEMA_TERMS.find(
    (t) =>
      clean.includes(t.acronym.toLowerCase()) ||
      t.acronym.toLowerCase().includes(clean) ||
      t.aliases.some((a) => clean.includes(a.toLowerCase()))
  );
  if (partialMatch) return partialMatch;

  // Secondary fallback to regulatoryDictionary if present
  const fallback = lookupRegulatoryAcronym(query);
  if (fallback) {
    return {
      id: fallback.id,
      acronym: fallback.acronym,
      aliases: [fallback.acronym],
      fullName: fallback.fullName,
      jurisdiction: fallback.jurisdiction,
      category: fallback.category,
      oscalMapping: `oscal-${fallback.id}`,
      controlDomain: 'CD-01 — CD-10',
      definition: fallback.conciseExplanation,
      gienEnforcement: fallback.gienEnforcementSummary
    };
  }

  return undefined;
}

interface RegulatoryTermTooltipProps {
  term: string;
  children?: React.ReactNode;
  className?: string;
}

export const RegulatoryTermTooltip: React.FC<RegulatoryTermTooltipProps> = ({
  term,
  children,
  className = ''
}) => {
  const resolved = resolveGovernanceTerm(term);
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [coords, setCoords] = useState<{ top: number; left: number; showAbove: boolean }>({
    top: 0,
    left: 0,
    showAbove: false
  });

  const triggerRef = useRef<HTMLSpanElement | null>(null);
  const timeoutRef = useRef<number | null>(null);

  const updateCoordinates = () => {
    if (!triggerRef.current) return;
    const rect = triggerRef.current.getBoundingClientRect();
    const cardWidth = 360;
    const estimatedHeight = 235;
    const viewportW = window.innerWidth;
    const viewportH = window.innerHeight;

    let left = rect.left + rect.width / 2 - cardWidth / 2;
    if (left < 12) left = 12;
    if (left + cardWidth > viewportW - 12) {
      left = Math.max(12, viewportW - cardWidth - 12);
    }

    const spaceBelow = viewportH - rect.bottom;
    const showAbove = spaceBelow < estimatedHeight + 16 && rect.top > estimatedHeight + 16;
    const top = showAbove ? rect.top - 8 : rect.bottom + 8;

    setCoords({ top, left, showAbove });
  };

  const handleOpen = () => {
    if (timeoutRef.current) window.clearTimeout(timeoutRef.current);
    updateCoordinates();
    setIsOpen(true);
  };

  const handleClose = () => {
    timeoutRef.current = window.setTimeout(() => {
      setIsOpen(false);
    }, 110);
  };

  useEffect(() => {
    if (!isOpen) return;
    const onScrollOrResize = () => updateCoordinates();
    window.addEventListener('scroll', onScrollOrResize, true);
    window.addEventListener('resize', onScrollOrResize);
    return () => {
      window.removeEventListener('scroll', onScrollOrResize, true);
      window.removeEventListener('resize', onScrollOrResize);
    };
  }, [isOpen]);

  if (!resolved) {
    return <span className={className}>{children || term}</span>;
  }

  return (
    <>
      <span
        ref={triggerRef}
        tabIndex={0}
        onMouseEnter={handleOpen}
        onMouseLeave={handleClose}
        onFocus={handleOpen}
        onBlur={handleClose}
        onClick={(e) => {
          e.stopPropagation();
          updateCoordinates();
          setIsOpen((prev) => !prev);
        }}
        className={`inline-flex items-center gap-0.5 border-b border-dotted border-indigo-400/75 hover:border-cyan-400 text-indigo-200 hover:text-cyan-200 cursor-help transition-colors focus:outline-none focus:ring-1 focus:ring-cyan-400 rounded-xs ${className}`}
      >
        {children || resolved.acronym}
      </span>

      {isOpen &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            role="tooltip"
            onMouseEnter={() => {
              if (timeoutRef.current) window.clearTimeout(timeoutRef.current);
            }}
            onMouseLeave={handleClose}
            style={{
              position: 'fixed',
              top: `${coords.top}px`,
              left: `${coords.left}px`,
              transform: coords.showAbove ? 'translateY(-100%)' : 'none',
              width: '360px',
              maxWidth: 'calc(100vw - 24px)',
              zIndex: 9999
            }}
            className="p-3.5 rounded-xl bg-gray-950/98 backdrop-blur-md border border-indigo-500/50 shadow-2xl shadow-black/90 text-left space-y-2.5 animate-in fade-in duration-150"
          >
            {/* Top Header */}
            <div className="flex items-start justify-between gap-2 border-b border-gray-800 pb-2">
              <div>
                <div className="flex items-center gap-1.5 text-xs font-mono">
                  <BookOpen className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                  <span className="font-bold text-white">{resolved.acronym}</span>
                  <span className="text-gray-500">·</span>
                  <span className="text-[10px] text-indigo-300">{resolved.controlDomain}</span>
                </div>
                <div className="text-xs font-semibold text-gray-100 mt-0.5 leading-snug">
                  {resolved.fullName}
                </div>
              </div>
              <span className="text-[10px] font-mono text-gray-400 shrink-0">
                {governanceGlossarySchema.schemaVersion}
              </span>
            </div>

            {/* Definition */}
            <p className="text-[11px] text-gray-300 leading-relaxed font-sans">
              {resolved.definition}
            </p>

            {/* GIEN Enforcement & OSCAL Mapping */}
            <div className="p-2 rounded-lg bg-gray-900/90 border border-gray-800 space-y-1 text-[10px] font-mono">
              <div className="flex items-center justify-between text-gray-400">
                <span className="flex items-center gap-1 text-emerald-400 font-bold">
                  <ShieldCheck className="w-3 h-3" />
                  GIEN Enforcement
                </span>
                <span className="text-cyan-300">{resolved.oscalMapping}</span>
              </div>
              <p className="text-gray-300 font-sans leading-snug">
                {resolved.gienEnforcement}
              </p>
            </div>

            {/* Jurisdiction Footer */}
            <div className="flex items-center justify-between text-[10px] font-mono text-gray-400 pt-0.5">
              <span className="flex items-center gap-1 truncate">
                <Scale className="w-3 h-3 text-indigo-400 shrink-0" />
                <span className="truncate">{resolved.jurisdiction}</span>
              </span>
              <span className="flex items-center gap-1 text-gray-500 shrink-0">
                <Cpu className="w-3 h-3" />
                <span>JSON Schema</span>
              </span>
            </div>
          </div>,
          document.body
        )}
    </>
  );
};

// Regex matching known regulatory acronyms in text strings
const ACRONYM_PATTERNS = [
  'EU AI Act',
  'NIST AI RMF 1\\.0',
  'NIST AI RMF',
  'AI 600-1',
  'ISO/IEC 42001',
  'Basel III/IV',
  'SEC Rule 17a-4',
  'SR 11-7',
  'SR 26-2',
  'OSCAL 1\\.1\\.2',
  'OPA-Rego',
  'GIEN-ZTAI-02',
  'ML-DSA-65',
  'CFE-1\\.0',
  'SGR-028',
  'DORA',
  'NIS2',
  'GDPR',
  'RTEE',
  'vTPM',
  'S_sys',
  'G-SRI',
  'C-SRI'
];

const ACRONYM_REGEX = new RegExp(`\\b(${ACRONYM_PATTERNS.join('|')})\\b`, 'g');

export const AutoHighlightRegulatoryTerms: React.FC<{
  text: string;
  className?: string;
}> = ({ text, className = '' }) => {
  if (!text) return null;
  const parts = text.split(ACRONYM_REGEX);

  return (
    <span className={className}>
      {parts.map((part, idx) => {
        if (idx % 2 === 1) {
          return (
            <RegulatoryTermTooltip key={`${part}-${idx}`} term={part}>
              {part}
            </RegulatoryTermTooltip>
          );
        }
        return <React.Fragment key={idx}>{part}</React.Fragment>;
      })}
    </span>
  );
};

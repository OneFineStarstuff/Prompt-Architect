import React, { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import {
  lookupRegulatoryAcronym,
  RegulatoryAcronymDefinition
} from '../../data/regulatoryDictionary';
import {
  BookOpen,
  ShieldCheck,
  Globe,
  Scale,
  Cpu,
  Pin,
  X
} from 'lucide-react';

interface RegulatoryAcronymHoverCardProps {
  acronymKey: string;
  children?: React.ReactNode;
  className?: string;
  badgeVariant?: 'inline' | 'pill' | 'header';
}

const CATEGORY_STYLES: Record<
  RegulatoryAcronymDefinition['category'],
  { label: string; classes: string }
> = {
  AI_GOVERNANCE: {
    label: 'AI Governance Standard',
    classes: 'bg-indigo-950 text-indigo-300 border-indigo-700/70'
  },
  FINANCIAL_PRUDENTIAL: {
    label: 'Prudential Financial Mandate',
    classes: 'bg-emerald-950 text-emerald-300 border-emerald-700/70'
  },
  CYBER_RESILIENCE: {
    label: 'Cyber & Operational Resilience',
    classes: 'bg-amber-950 text-amber-300 border-amber-700/70'
  },
  TREATY_CONSTITUTIONAL: {
    label: 'Treaty & Constitutional Accord',
    classes: 'bg-cyan-950 text-cyan-300 border-cyan-700/70'
  }
};

export const RegulatoryAcronymHoverCard: React.FC<
  RegulatoryAcronymHoverCardProps
> = ({ acronymKey, children, className = '', badgeVariant = 'pill' }) => {
  const definition = lookupRegulatoryAcronym(acronymKey);
  const triggerRef = useRef<HTMLSpanElement | null>(null);
  const closeTimeoutRef = useRef<number | null>(null);

  const [isOpen, setIsOpen] = useState(false);
  const [isPinned, setIsPinned] = useState(false);
  const [coords, setCoords] = useState<{ top: number; left: number }>({
    top: 0,
    left: 0
  });

  const updatePosition = () => {
    if (!triggerRef.current) return;
    const rect = triggerRef.current.getBoundingClientRect();
    const cardWidth = 360;
    const cardApproxHeight = 310;
    const viewportW = window.innerWidth;
    const viewportH = window.innerHeight;

    let left = rect.left + rect.width / 2 - cardWidth / 2;
    left = Math.max(12, Math.min(left, viewportW - cardWidth - 12));

    let top = rect.bottom + 8;
    if (top + cardApproxHeight > viewportH - 12 && rect.top > cardApproxHeight + 16) {
      top = rect.top - cardApproxHeight - 8;
    }

    setCoords({ top, left });
  };

  const handleMouseEnter = () => {
    if (closeTimeoutRef.current) {
      window.clearTimeout(closeTimeoutRef.current);
      closeTimeoutRef.current = null;
    }
    updatePosition();
    setIsOpen(true);
  };

  const handleMouseLeave = () => {
    if (isPinned) return;
    closeTimeoutRef.current = window.setTimeout(() => {
      setIsOpen(false);
    }, 150);
  };

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    updatePosition();
    if (!isOpen) {
      setIsOpen(true);
      setIsPinned(true);
    } else {
      setIsPinned((prev) => !prev);
    }
  };

  useEffect(() => {
    if (!isOpen) return;
    const handleScrollOrResize = () => {
      updatePosition();
    };
    window.addEventListener('scroll', handleScrollOrResize, true);
    window.addEventListener('resize', handleScrollOrResize);
    return () => {
      window.removeEventListener('scroll', handleScrollOrResize, true);
      window.removeEventListener('resize', handleScrollOrResize);
    };
  }, [isOpen]);

  if (!definition) {
    return <span className={className}>{children || acronymKey}</span>;
  }

  const catMeta = CATEGORY_STYLES[definition.category];

  return (
    <>
      <span
        ref={triggerRef}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        onClick={handleClick}
        className={`inline-flex items-center gap-1 cursor-help transition-colors ${
          badgeVariant === 'pill'
            ? 'px-2 py-0.5 rounded-md bg-gray-950 hover:bg-indigo-950/70 border border-gray-800 hover:border-indigo-500/70 text-gray-200 hover:text-indigo-200 font-mono text-[11px]'
            : badgeVariant === 'header'
            ? 'hover:text-indigo-300 underline decoration-dotted decoration-indigo-400/70 underline-offset-4'
            : 'underline decoration-dotted decoration-indigo-400/70 underline-offset-2 hover:text-indigo-300'
        } ${className}`}
      >
        {children || <span>{definition.acronym}</span>}
        <BookOpen className="w-3 h-3 text-indigo-400/80 shrink-0" />
      </span>

      {isOpen &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            onMouseEnter={handleMouseEnter}
            onMouseLeave={handleMouseLeave}
            onClick={(e) => e.stopPropagation()}
            style={{
              position: 'fixed',
              top: `${coords.top}px`,
              left: `${coords.left}px`,
              width: '360px',
              zIndex: 9999
            }}
            className="rounded-xl bg-gray-950/98 border border-indigo-500/60 shadow-2xl shadow-black/80 p-4 text-left font-sans animate-in fade-in zoom-in-95 duration-150"
          >
            {/* Top Bar: Acronym + Category + Pin/Close */}
            <div className="flex items-start justify-between gap-2 border-b border-gray-800 pb-2.5">
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="px-2 py-0.5 rounded bg-indigo-600 text-white font-mono text-xs font-bold">
                    {definition.acronym}
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded text-[10px] font-mono border ${catMeta.classes}`}
                  >
                    {catMeta.label}
                  </span>
                </div>
                <h4 className="text-xs font-bold text-gray-100 mt-1.5 leading-snug">
                  {definition.fullName}
                </h4>
              </div>

              {isPinned && (
                <button
                  onClick={() => {
                    setIsPinned(false);
                    setIsOpen(false);
                  }}
                  className="p-1 rounded hover:bg-gray-800 text-gray-400 hover:text-gray-200 cursor-pointer"
                  title="Close pinned regulatory card"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Jurisdiction & Authority */}
            <div className="grid grid-cols-2 gap-2 my-2.5 text-[10px] font-mono">
              <div className="p-1.5 rounded bg-gray-900 border border-gray-800/80">
                <span className="text-gray-400 flex items-center gap-1">
                  <Globe className="w-3 h-3 text-cyan-400" /> Jurisdiction
                </span>
                <span className="text-gray-200 font-semibold block mt-0.5 truncate">
                  {definition.jurisdiction}
                </span>
              </div>
              <div className="p-1.5 rounded bg-gray-900 border border-gray-800/80">
                <span className="text-gray-400 flex items-center gap-1">
                  <Scale className="w-3 h-3 text-indigo-400" /> Authority
                </span>
                <span
                  className="text-gray-200 font-semibold block mt-0.5 truncate"
                  title={definition.issuingAuthority}
                >
                  {definition.issuingAuthority}
                </span>
              </div>
            </div>

            {/* Concise Regulatory Explanation */}
            <p className="text-[11px] text-gray-300 leading-relaxed">
              {definition.conciseExplanation}
            </p>

            {/* Key Articles / Mandates */}
            <div className="mt-2.5">
              <span className="text-[10px] font-mono uppercase tracking-wider text-gray-400 block mb-1">
                Key Statutory Articles & Obligations
              </span>
              <div className="flex flex-wrap gap-1">
                {definition.keyMandates.map((m) => (
                  <span
                    key={m}
                    className="px-1.5 py-0.5 rounded bg-gray-900 border border-gray-800 text-[10px] font-mono text-indigo-300"
                  >
                    {m}
                  </span>
                ))}
              </div>
            </div>

            {/* GIEN Automated Enforcement */}
            <div className="mt-2.5 p-2 rounded-lg bg-emerald-950/30 border border-emerald-800/50 text-[10px] space-y-0.5">
              <span className="font-mono font-bold text-emerald-300 flex items-center gap-1">
                <ShieldCheck className="w-3 h-3 text-emerald-400" />
                GIEN Mesh Enforcement & Attestation:
              </span>
              <p className="text-gray-300 leading-snug">
                {definition.gienEnforcementSummary}
              </p>
            </div>

            {/* Footer: OSCAL Profile ID */}
            <div className="mt-2 pt-2 border-t border-gray-800/80 flex items-center justify-between text-[10px] font-mono text-gray-400">
              <span className="flex items-center gap-1">
                <Cpu className="w-3 h-3 text-cyan-400" />
                {definition.oscalProfileId}
              </span>
              <span className="text-indigo-400 flex items-center gap-1">
                <Pin className="w-2.5 h-2.5" />
                {isPinned ? 'Pinned (Click X to close)' : 'Click to pin'}
              </span>
            </div>
          </div>,
          document.body
        )}
    </>
  );
};

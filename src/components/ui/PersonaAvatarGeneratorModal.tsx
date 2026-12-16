import React, { useState, useEffect, useRef } from 'react';
import {
  Sparkles,
  X,
  RefreshCw,
  Download,
  Check,
  Shield,
  Cpu,
  Fingerprint,
  Layers,
  Zap,
  Sliders,
  Palette,
  Terminal,
  BookOpen,
  Feather,
  Orbit,
  CheckCircle2
} from 'lucide-react';
import { Persona } from '../../types';
import { useToast } from './Toast';

interface PersonaAvatarGeneratorModalProps {
  isOpen: boolean;
  onClose: () => void;
  persona: Persona;
  onSaveAvatar: (avatarSvg: string, avatarPrompt: string) => void;
}

export type AvatarStyle = 'CYBERNETIC_BADGE' | 'MINIMAL_GLYPH' | 'HOLO_CONSTELLATION' | 'EXECUTIVE_SEAL' | 'QUANTUM_MATRIX';

export const PersonaAvatarGeneratorModal: React.FC<PersonaAvatarGeneratorModalProps> = ({
  isOpen,
  onClose,
  persona,
  onSaveAvatar
}) => {
  const { addToast } = useToast();
  const [selectedStyle, setSelectedStyle] = useState<AvatarStyle>('CYBERNETIC_BADGE');
  const [colorTheme, setColorTheme] = useState<string>(persona.colorTheme || 'cyan');
  const [prompt, setPrompt] = useState<string>('');
  const [selectedEmblem, setSelectedEmblem] = useState<string>('shield');
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedSvg, setGeneratedSvg] = useState<string>('');
  const svgContainerRef = useRef<HTMLDivElement>(null);

  // Initialize prompt from persona
  useEffect(() => {
    if (persona) {
      const defaultP = `Professional ${persona.name} avatar icon, ${persona.tone} tone, ${persona.principles?.slice(0, 60)}..., high-resolution vector emblem`;
      setPrompt(persona.avatarPrompt || defaultP);
      setColorTheme(persona.colorTheme || 'cyan');
      generateSvgAvatar(selectedStyle, persona.colorTheme || 'cyan', selectedEmblem, persona.name);
    }
  }, [persona, isOpen]);

  // Color mappings
  const themeColors: Record<string, { primary: string; secondary: string; glow: string; text: string }> = {
    cyan: { primary: '#06b6d4', secondary: '#0891b2', glow: '#22d3ee', text: '#ecfeff' },
    blue: { primary: '#3b82f6', secondary: '#2563eb', glow: '#60a5fa', text: '#eff6ff' },
    emerald: { primary: '#10b981', secondary: '#059669', glow: '#34d399', text: '#ecfdf5' },
    amber: { primary: '#f59e0b', secondary: '#d97706', glow: '#fbbf24', text: '#fffbeb' },
    fuchsia: { primary: '#d946ef', secondary: '#c026d3', glow: '#e879f9', text: '#fdf4ff' },
    rose: { primary: '#f43f5e', secondary: '#e11d48', glow: '#fb7185', text: '#fff1f2' },
    purple: { primary: '#a855f7', secondary: '#9333ea', glow: '#c084fc', text: '#faf5ff' },
    slate: { primary: '#64748b', secondary: '#475569', glow: '#94a3b8', text: '#f8fafc' }
  };

  const currentColors = themeColors[colorTheme] || themeColors.cyan;

  // Generate crisp procedural vector SVG avatar
  const generateSvgAvatar = (style: AvatarStyle, theme: string, emblem: string, name: string) => {
    const c = themeColors[theme] || themeColors.cyan;
    const initial = name ? name.charAt(0).toUpperCase() : 'A';
    const subInitial = name.split(' ')[1] ? name.split(' ')[1].charAt(0).toUpperCase() : '';

    let svgContent = '';

    if (style === 'CYBERNETIC_BADGE') {
      svgContent = `
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="100%" height="100%">
          <defs>
            <linearGradient id="grad-cyber-${theme}" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stop-color="${c.primary}" stop-opacity="0.8"/>
              <stop offset="100%" stop-color="${c.secondary}" stop-opacity="0.2"/>
            </linearGradient>
            <filter id="glow-${theme}" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="6" result="blur" />
              <feComposite in="SourceGraphic" in2="blur" operator="over"/>
            </filter>
          </defs>
          <rect width="200" height="200" rx="36" fill="#030712" />
          <polygon points="100,18 178,58 178,142 100,182 22,142 22,58" fill="url(#grad-cyber-${theme})" stroke="${c.glow}" stroke-width="2.5" />
          <circle cx="100" cy="100" r="54" fill="#090d16" stroke="${c.primary}" stroke-width="2" stroke-dasharray="6,4" />
          <circle cx="100" cy="100" r="42" fill="#0f172a" />
          <!-- Emblem Accent -->
          <text x="100" y="112" font-family="ui-monospace, monospace" font-size="34" font-weight="900" fill="${c.text}" text-anchor="middle" filter="url(#glow-${theme})">${initial}${subInitial}</text>
          <!-- Corner Tech Accents -->
          <circle cx="100" cy="18" r="4" fill="${c.glow}" />
          <circle cx="178" cy="58" r="4" fill="${c.glow}" />
          <circle cx="178" cy="142" r="4" fill="${c.glow}" />
          <circle cx="100" cy="182" r="4" fill="${c.glow}" />
          <circle cx="22" cy="142" r="4" fill="${c.glow}" />
          <circle cx="22" cy="58" r="4" fill="${c.glow}" />
        </svg>
      `;
    } else if (style === 'MINIMAL_GLYPH') {
      svgContent = `
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="100%" height="100%">
          <rect width="200" height="200" rx="40" fill="#090d16" stroke="#1e293b" stroke-width="2" />
          <circle cx="100" cy="100" r="68" fill="#0f172a" stroke="${c.primary}" stroke-width="3" />
          <circle cx="100" cy="100" r="50" fill="${c.secondary}" fill-opacity="0.15" />
          <text x="100" y="114" font-family="system-ui, sans-serif" font-size="40" font-weight="800" fill="${c.glow}" text-anchor="middle">${initial}${subInitial}</text>
          <path d="M 60 100 A 40 40 0 0 1 140 100" fill="none" stroke="${c.glow}" stroke-width="2.5" stroke-linecap="round" stroke-dasharray="8 6" />
        </svg>
      `;
    } else if (style === 'HOLO_CONSTELLATION') {
      svgContent = `
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="100%" height="100%">
          <defs>
            <radialGradient id="holo-bg-${theme}" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stop-color="${c.secondary}" stop-opacity="0.35"/>
              <stop offset="100%" stop-color="#020617" stop-opacity="0.95"/>
            </radialGradient>
          </defs>
          <rect width="200" height="200" rx="100" fill="url(#holo-bg-${theme})" stroke="${c.primary}" stroke-width="2.5" />
          <!-- Star Lattice -->
          <line x1="100" y1="35" x2="160" y2="80" stroke="${c.glow}" stroke-width="1.5" stroke-opacity="0.6"/>
          <line x1="160" y1="80" x2="140" y2="155" stroke="${c.glow}" stroke-width="1.5" stroke-opacity="0.6"/>
          <line x1="140" y1="155" x2="60" y2="155" stroke="${c.glow}" stroke-width="1.5" stroke-opacity="0.6"/>
          <line x1="60" y1="155" x2="40" y2="80" stroke="${c.glow}" stroke-width="1.5" stroke-opacity="0.6"/>
          <line x1="40" y1="80" x2="100" y2="35" stroke="${c.glow}" stroke-width="1.5" stroke-opacity="0.6"/>
          <line x1="100" y1="35" x2="100" y2="100" stroke="${c.glow}" stroke-width="1.5" stroke-opacity="0.4"/>
          <!-- Star Nodes -->
          <circle cx="100" cy="35" r="4.5" fill="${c.glow}"/>
          <circle cx="160" cy="80" r="4.5" fill="${c.glow}"/>
          <circle cx="140" cy="155" r="4.5" fill="${c.glow}"/>
          <circle cx="60" cy="155" r="4.5" fill="${c.glow}"/>
          <circle cx="40" cy="80" r="4.5" fill="${c.glow}"/>
          <!-- Center Monogram -->
          <circle cx="100" cy="100" r="32" fill="#0b0f19" stroke="${c.glow}" stroke-width="2"/>
          <text x="100" y="110" font-family="ui-monospace, monospace" font-size="24" font-weight="900" fill="${c.text}" text-anchor="middle">${initial}${subInitial}</text>
        </svg>
      `;
    } else if (style === 'EXECUTIVE_SEAL') {
      svgContent = `
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="100%" height="100%">
          <rect width="200" height="200" rx="36" fill="#050811" />
          <circle cx="100" cy="100" r="82" fill="none" stroke="${c.primary}" stroke-width="3" />
          <circle cx="100" cy="100" r="74" fill="none" stroke="${c.glow}" stroke-width="1" stroke-dasharray="3,3" />
          <circle cx="100" cy="100" r="54" fill="#0a0f1d" stroke="${c.secondary}" stroke-width="2" />
          <text x="100" y="112" font-family="Georgia, serif" font-size="34" font-weight="700" fill="${c.text}" text-anchor="middle">${initial}${subInitial}</text>
          <!-- Decorative Stars -->
          <text x="100" y="38" font-size="12" fill="${c.glow}" text-anchor="middle">★</text>
          <text x="100" y="174" font-size="12" fill="${c.glow}" text-anchor="middle">★</text>
        </svg>
      `;
    } else {
      // QUANTUM_MATRIX
      svgContent = `
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="100%" height="100%">
          <rect width="200" height="200" rx="32" fill="#02040a" stroke="#1e293b" stroke-width="1.5" />
          <!-- Matrix Grid Lines -->
          <line x1="30" y1="100" x2="170" y2="100" stroke="${c.primary}" stroke-width="1" stroke-opacity="0.3" />
          <line x1="100" y1="30" x2="100" y2="170" stroke="${c.primary}" stroke-width="1" stroke-opacity="0.3" />
          <circle cx="100" cy="100" r="62" fill="none" stroke="${c.glow}" stroke-width="2" stroke-dasharray="12,6" />
          <rect x="58" y="58" width="84" height="84" rx="16" fill="#080e1a" stroke="${c.primary}" stroke-width="2" transform="rotate(45 100 100)" />
          <text x="100" y="112" font-family="ui-monospace, monospace" font-size="32" font-weight="900" fill="${c.text}" text-anchor="middle">${initial}${subInitial}</text>
        </svg>
      `;
    }

    setGeneratedSvg(svgContent.trim());
  };

  const handleRegenerate = () => {
    setIsGenerating(true);
    setTimeout(() => {
      generateSvgAvatar(selectedStyle, colorTheme, selectedEmblem, persona.name);
      setIsGenerating(false);
      addToast('New custom persona avatar rendered!', 'success');
    }, 300);
  };

  const handleSave = () => {
    if (!generatedSvg) {
      addToast('Please generate an avatar first.', 'warning');
      return;
    }
    onSaveAvatar(generatedSvg, prompt);
    addToast(`Avatar icon updated and saved to ${persona.name}!`, 'success');
    onClose();
  };

  const handleDownloadSvg = () => {
    if (!generatedSvg) return;
    const blob = new Blob([generatedSvg], { type: 'image/svg+xml' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${persona.id}_avatar.svg`;
    a.click();
    URL.revokeObjectURL(url);
    addToast('SVG avatar icon downloaded.', 'info');
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl flex flex-col">
        {/* Modal Header */}
        <div className="p-4 bg-slate-950 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-gradient-to-tr from-cyan-600 to-indigo-600 text-white">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-slate-100 flex items-center gap-2">
                AI Persona Avatar Icon Studio
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-cyan-950 text-cyan-300 border border-cyan-800">
                  {persona.name}
                </span>
              </h2>
              <p className="text-xs text-slate-400">
                Design custom, professional vector avatar icons tailored to this persona's specialization and tone.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
            {/* Left: Interactive Avatar Preview */}
            <div className="md:col-span-5 flex flex-col items-center justify-center p-6 bg-slate-950 rounded-2xl border border-slate-800/80 space-y-4">
              <div
                ref={svgContainerRef}
                className="w-44 h-44 rounded-3xl p-1 shadow-2xl bg-slate-900 border border-slate-800 flex items-center justify-center transition-all duration-300 hover:scale-105"
                dangerouslySetInnerHTML={{ __html: generatedSvg }}
              />

              <div className="text-center space-y-1">
                <span className="text-xs font-mono font-bold text-slate-200 block">{persona.name}</span>
                <span className="text-[11px] font-mono text-cyan-400 block">{selectedStyle.replace('_', ' ')}</span>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-2 w-full pt-2">
                <button
                  onClick={handleRegenerate}
                  disabled={isGenerating}
                  className="flex-1 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg text-xs font-mono font-semibold flex items-center justify-center gap-1.5 transition-colors border border-slate-700"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isGenerating ? 'animate-spin text-cyan-400' : ''}`} />
                  Regenerate
                </button>
                <button
                  onClick={handleDownloadSvg}
                  className="p-1.5 bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white rounded-lg transition-colors border border-slate-700"
                  title="Download SVG"
                >
                  <Download className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Right: Controls & Presets */}
            <div className="md:col-span-7 space-y-4">
              {/* Style Presets */}
              <div>
                <label className="text-xs font-mono text-slate-400 uppercase tracking-wider block mb-2 font-bold">
                  Vector Art Style
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { id: 'CYBERNETIC_BADGE', label: 'Cybernetic Badge', icon: Shield },
                    { id: 'MINIMAL_GLYPH', label: 'Minimal Glyph', icon: Fingerprint },
                    { id: 'HOLO_CONSTELLATION', label: 'Holo Constellation', icon: Orbit },
                    { id: 'EXECUTIVE_SEAL', label: 'Executive Seal', icon: BookOpen },
                    { id: 'QUANTUM_MATRIX', label: 'Quantum Matrix', icon: Cpu }
                  ].map((st) => {
                    const IconComp = st.icon;
                    return (
                      <button
                        key={st.id}
                        onClick={() => {
                          setSelectedStyle(st.id as AvatarStyle);
                          generateSvgAvatar(st.id as AvatarStyle, colorTheme, selectedEmblem, persona.name);
                        }}
                        className={`p-2.5 rounded-xl border text-xs font-mono text-left flex items-center gap-2 transition-all ${
                          selectedStyle === st.id
                            ? 'bg-cyan-950/60 border-cyan-500 text-cyan-200 font-bold shadow-sm'
                            : 'bg-slate-950 border-slate-800 text-slate-400 hover:bg-slate-850 hover:text-slate-200'
                        }`}
                      >
                        <IconComp className="w-4 h-4 shrink-0 text-cyan-400" />
                        <span className="truncate">{st.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Color Theme Selector */}
              <div>
                <label className="text-xs font-mono text-slate-400 uppercase tracking-wider block mb-2 font-bold">
                  Color Accent Palette
                </label>
                <div className="flex flex-wrap gap-2">
                  {Object.keys(themeColors).map((cKey) => (
                    <button
                      key={cKey}
                      onClick={() => {
                        setColorTheme(cKey);
                        generateSvgAvatar(selectedStyle, cKey, selectedEmblem, persona.name);
                      }}
                      className={`px-2.5 py-1 rounded-lg text-xs font-mono capitalize transition-all border flex items-center gap-1.5 ${
                        colorTheme === cKey
                          ? 'border-white text-white font-bold bg-slate-800 shadow'
                          : 'border-slate-800 text-slate-400 bg-slate-950 hover:bg-slate-850'
                      }`}
                    >
                      <span
                        className="w-2.5 h-2.5 rounded-full inline-block"
                        style={{ backgroundColor: themeColors[cKey].primary }}
                      />
                      {cKey}
                    </button>
                  ))}
                </div>
              </div>

              {/* Prompt Customization */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs font-mono text-slate-400">
                  <span className="font-bold flex items-center gap-1">
                    <Sliders className="w-3.5 h-3.5 text-cyan-400" /> Avatar Prompt Specification
                  </span>
                  <button
                    onClick={() => {
                      const auto = `High-tech vector insignia for ${persona.name}, ${persona.tone} style, theme: ${colorTheme}`;
                      setPrompt(auto);
                      generateSvgAvatar(selectedStyle, colorTheme, selectedEmblem, persona.name);
                    }}
                    className="text-[11px] text-cyan-400 hover:underline"
                  >
                    Reset to Default
                  </button>
                </div>
                <textarea
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-xs text-slate-200 font-mono resize-none h-16 focus:outline-none focus:border-cyan-500"
                  placeholder="Avatar generation prompt..."
                />
              </div>
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="p-4 bg-slate-950 border-t border-slate-800 flex items-center justify-between">
          <span className="text-xs font-mono text-slate-400">
            Vector format · Resolution independent · Saved to persona record
          </span>
          <div className="flex items-center gap-3">
            <button
              onClick={onClose}
              className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-xs font-mono font-bold transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              className="px-5 py-2 bg-gradient-to-r from-cyan-600 to-indigo-600 hover:from-cyan-500 hover:to-indigo-500 text-white rounded-lg text-xs font-mono font-bold flex items-center gap-2 transition-all shadow-[0_0_15px_rgba(6,182,212,0.4)]"
            >
              <CheckCircle2 className="w-4 h-4" /> Save Avatar to Persona
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

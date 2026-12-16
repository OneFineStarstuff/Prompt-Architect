import React, { useRef, useState, useEffect } from 'react';

interface SyntaxHighlightedEditorProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
  knownVariables?: string[];
}

export const SyntaxHighlightedEditor: React.FC<SyntaxHighlightedEditorProps> = ({ value, onChange, placeholder, className, knownVariables = [] }) => {
  const backdropRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  
  const [showAutocomplete, setShowAutocomplete] = useState(false);
  const [autocompleteFilter, setAutocompleteFilter] = useState('');
  const [autocompleteCursor, setAutocompleteCursor] = useState({ top: 0, left: 0 });
  const [selectedIndex, setSelectedIndex] = useState(0);

  const filteredVariables = knownVariables.filter(v => v.toLowerCase().includes(autocompleteFilter.toLowerCase()));

  const handleScroll = (e: React.UIEvent<HTMLTextAreaElement>) => {
    if (backdropRef.current) {
      backdropRef.current.scrollTop = e.currentTarget.scrollTop;
      backdropRef.current.scrollLeft = e.currentTarget.scrollLeft;
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const text = e.target.value;
    onChange(text);

    // Naive cursor position detection for auto-complete logic
    const cursorPosition = e.target.selectionStart;
    const textBeforeCursor = text.slice(0, cursorPosition);
    
    const match = textBeforeCursor.match(/\{\{([a-zA-Z0-9_]*)$/);
    if (match) {
      setAutocompleteFilter(match[1]);
      setShowAutocomplete(true);
      setSelectedIndex(0);
      
      // Calculate a rough position (this is an approximation for absolute overlay)
      // Since generic textareas don't expose cursor coords easily, we will place the menu
      // near the bottom right of the textarea, or fixed based on a quick calculation.
    } else {
      setShowAutocomplete(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (showAutocomplete && filteredVariables.length > 0) {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex(prev => (prev + 1) % filteredVariables.length);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex(prev => (prev - 1 + filteredVariables.length) % filteredVariables.length);
      } else if (e.key === 'Enter' || e.key === 'Tab') {
        e.preventDefault();
        insertVariable(filteredVariables[selectedIndex]);
      } else if (e.key === 'Escape') {
        setShowAutocomplete(false);
      }
    }
  };

  const insertVariable = (variableName: string) => {
    if (!textareaRef.current) return;
    const cursorPosition = textareaRef.current.selectionStart;
    const textBeforeCursor = value.slice(0, cursorPosition);
    const match = textBeforeCursor.match(/\{\{([a-zA-Z0-9_]*)$/);
    
    if (match) {
      const start = cursorPosition - match[1].length - 2; // -2 for {{
      const end = cursorPosition;
      
      const newText = value.slice(0, start) + `{{${variableName}}}` + value.slice(end);
      onChange(newText);
      setShowAutocomplete(false);
      
      // Restore focus
      setTimeout(() => {
        if (textareaRef.current) {
          textareaRef.current.focus();
          const newCursor = start + variableName.length + 4; // +4 for {{}}
          textareaRef.current.setSelectionRange(newCursor, newCursor);
        }
      }, 0);
    }
  };

  const renderHighlightedText = () => {
    if (!value) return placeholder ? <span className="text-slate-500">{placeholder}</span> : '';
    const parts = value.split(/(\{\{.*?\}\})/g);
    return parts.map((part, i) => {
      if (part.startsWith('{{') && part.endsWith('}}')) {
        return (
          <span key={i} className="text-emerald-400 font-bold bg-emerald-900/30 rounded px-1">
            {part}
          </span>
        );
      }
      return <span key={i}>{part}</span>;
    });
  };

  return (
    <div className={`relative ${className || ''}`}>
      <div 
        ref={backdropRef}
        className="absolute inset-0 w-full h-full p-4 whitespace-pre-wrap break-words overflow-auto pointer-events-none font-mono text-sm leading-relaxed text-slate-200"
        aria-hidden="true"
      >
        {renderHighlightedText()}
        <br />
      </div>
      
      <textarea
        ref={textareaRef}
        value={value}
        onChange={handleChange}
        onKeyDown={handleKeyDown}
        onScroll={handleScroll}
        placeholder={placeholder}
        className="absolute inset-0 w-full h-full p-4 resize-none outline-none font-mono text-sm leading-relaxed bg-transparent text-transparent caret-white"
        spellCheck="false"
      />

      {showAutocomplete && filteredVariables.length > 0 && (
        <div className="absolute bottom-4 left-4 z-50 bg-slate-800 border border-slate-700 rounded-md shadow-xl overflow-hidden max-w-xs min-w-[200px]">
          <div className="px-3 py-1.5 bg-slate-900 border-b border-slate-700 text-[10px] font-bold text-slate-400 uppercase">
            Suggesting Variables
          </div>
          <div className="max-h-48 overflow-y-auto">
            {filteredVariables.map((variable, idx) => (
              <div 
                key={variable}
                onClick={() => insertVariable(variable)}
                className={`px-3 py-2 text-xs font-mono cursor-pointer transition-colors ${idx === selectedIndex ? 'bg-indigo-600 text-white' : 'text-slate-300 hover:bg-slate-700'}`}
              >
                &#123;&#123; <span className={idx === selectedIndex ? 'text-white font-bold' : 'text-emerald-400 font-bold'}>{variable}</span> &#125;&#125;
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

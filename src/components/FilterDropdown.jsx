import { useState, useRef, useEffect } from 'react';

const FilterDropdown = ({ label, value, options, onChange, accentColor = 'blood' }) => {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const buttonRef = useRef(null);
  const [alignRight, setAlignRight] = useState(false);

  // Détermine dynamiquement si le menu doit s'ouvrir vers la gauche ou la droite
  useEffect(() => {
    if (!open || !buttonRef.current) return;
    const rect = buttonRef.current.getBoundingClientRect();
    const menuWidth = 200; // approximation
    const spaceRight = window.innerWidth - rect.left;
    setAlignRight(spaceRight < menuWidth + 16);
  }, [open]);

  // Fermeture au clic extérieur
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (ref.current && !ref.current.contains(e.target)) {
        setOpen(false);
      }
    };
    if (open) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [open]);

  // Fermeture sur Escape
  useEffect(() => {
    const handleEscape = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    if (open) document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [open]);

  const selected = options.find((o) => o.value === value) || options[0];
  const isActive = options.findIndex((o) => o.value === value) > 0;

  const accentClass = accentColor === 'ocre' ? 'text-ocre' : 'text-blood';

  return (
    <div ref={ref} className="relative">
      <button
        ref={buttonRef}
        type="button"
        onClick={() => setOpen(!open)}
        className={`inline-flex items-center gap-1.5 sm:gap-2 font-mono text-[10px] sm:text-[11px] uppercase tracking-widest px-2.5 sm:px-3 py-2 border transition-colors whitespace-nowrap ${
          isActive
            ? `${accentClass} border-current`
            : 'text-cream-dim border-cream/20 hover:border-cream/40 hover:text-cream'
        }`}
      >
        <span className="text-cream-muted text-[9px] sm:text-[10px]">{label}</span>
        <span>{selected.label}</span>
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          className={`w-3 h-3 transition-transform duration-200 ${open ? 'rotate-180' : ''}`}
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {open && (
        <div
          className={`absolute mt-2 min-w-[180px] bg-ink-900 border border-cream/10 shadow-2xl z-50 max-h-72 overflow-y-auto animate-fade-in ${
            alignRight ? 'right-0' : 'left-0'
          }`}
        >
          {options.map((opt) => {
            const active = opt.value === value;
            return (
              <button
                key={String(opt.value)}
                type="button"
                onClick={() => {
                  onChange(opt.value);
                  setOpen(false);
                }}
                className={`w-full text-left px-4 py-2.5 font-mono text-[11px] uppercase tracking-widest transition-colors flex items-center justify-between gap-3 ${
                  active
                    ? `${accentClass} bg-cream/5`
                    : 'text-cream-dim hover:text-cream hover:bg-cream/5'
                }`}
              >
                <span>{opt.label}</span>
                {active && <span className="text-current">●</span>}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default FilterDropdown;
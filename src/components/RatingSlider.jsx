const RatingInput = ({ value, onChange, max = 5 }) => {
  const handleChange = (e) => {
    const raw = e.target.value;
    if (raw === '') {
      onChange('');
      return;
    }
    let num = Number(raw);
    if (isNaN(num)) return;
    // Borne entre 0 et max
    if (num < 0) num = 0;
    if (num > max) num = max;
    onChange(num);
  };

  const displayValue = value === '' || value == null ? '' : value;
  const numericValue = Number(value) || 0;
  const percentage = Math.min((numericValue / max) * 100, 100);

  return (
    <div>
      <div className="flex items-baseline justify-between mb-3">
        <label className="font-mono text-xs text-cream-muted tracking-widest uppercase">
          Note sur Allociné
        </label>
        <span className="font-mono text-xs text-cream-muted">
          Sur {max} · décimales acceptées
        </span>
      </div>

      <div className="flex items-end gap-6">
        {/* Input numérique large */}
        <div className="flex items-baseline">
          <input
            type="number"
            min="0"
            max={max}
            step="0.1"
            value={displayValue}
            onChange={handleChange}
            placeholder="—"
            className="w-28 bg-transparent border-b border-cream/20 focus:border-ocre text-ocre font-display text-6xl font-bold outline-none tabular-nums transition-colors py-1"
          />
          <span className="font-mono text-sm text-cream-muted ml-2">
            / {max}
          </span>
        </div>

        {/* Barre de progression visuelle */}
        <div className="flex-1 pb-2">
          <div className="h-1 bg-ink-800 relative overflow-hidden">
            <div
              className="absolute inset-y-0 left-0 bg-ocre transition-all duration-300"
              style={{ width: `${percentage}%` }}
            />
          </div>
          <div className="flex justify-between mt-2 font-mono text-[10px] text-cream-muted uppercase tracking-widest">
            <span>0</span>
            <span>{(max / 2).toFixed(1)}</span>
            <span>{max}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RatingInput;
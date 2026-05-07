import { useState, useRef, useCallback } from 'react';

const ImageUpload = ({ value, onChange, error }) => {
  const inputRef = useRef(null);
  const [preview, setPreview] = useState(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleFile = useCallback(
    (file) => {
      if (!file) return;
      if (!file.type.startsWith('image/')) {
        return;
      }
      // Génère un preview
      const reader = new FileReader();
      reader.onload = (e) => setPreview(e.target.result);
      reader.readAsDataURL(file);
      onChange(file);
    },
    [onChange]
  );

  const handleChange = (e) => {
    const file = e.target.files?.[0];
    handleFile(file);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    handleFile(file);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleRemove = (e) => {
    e.stopPropagation();
    setPreview(null);
    onChange(null);
    if (inputRef.current) inputRef.current.value = '';
  };

  return (
    <div>
      <label className="block font-mono text-xs text-cream-muted tracking-widest uppercase mb-3">
        Affiche
      </label>

      <div
        onClick={() => inputRef.current?.click()}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        className={`relative aspect-[2/3] max-w-xs cursor-pointer border-2 border-dashed transition-all duration-300 group ${
          isDragging
            ? 'border-blood bg-blood/5'
            : preview
            ? 'border-transparent'
            : 'border-cream/20 hover:border-cream/40 bg-ink-900/50'
        } ${error ? 'border-blood' : ''}`}
      >
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          onChange={handleChange}
          className="hidden"
        />

        {preview ? (
          <>
            <img
              src={preview}
              alt="Aperçu"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-ink-950/0 group-hover:bg-ink-950/60 transition-colors duration-300 flex items-center justify-center opacity-0 group-hover:opacity-100">
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    inputRef.current?.click();
                  }}
                  className="bg-cream text-ink-950 px-4 py-2 text-xs font-mono uppercase tracking-widest hover:bg-blood hover:text-cream transition-colors"
                >
                  Changer
                </button>
                <button
                  type="button"
                  onClick={handleRemove}
                  className="border border-cream text-cream px-4 py-2 text-xs font-mono uppercase tracking-widest hover:bg-blood hover:border-blood transition-colors"
                >
                  Retirer
                </button>
              </div>
            </div>
          </>
        ) : (
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-6">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.2"
              className="w-10 h-10 text-cream-muted mb-4 group-hover:text-blood transition-colors"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5"
              />
            </svg>
            <p className="font-display text-base text-cream mb-1">
              Déposez une image
            </p>
            <p className="font-mono text-xs text-cream-muted uppercase tracking-widest">
              ou cliquez pour parcourir
            </p>
            <p className="font-mono text-[10px] text-cream-muted/60 uppercase tracking-widest mt-4">
              JPG · PNG · WEBP
            </p>
          </div>
        )}
      </div>

      {error && (
        <p className="mt-2 font-mono text-xs text-blood uppercase tracking-widest">
          — {error}
        </p>
      )}
    </div>
  );
};

export default ImageUpload;
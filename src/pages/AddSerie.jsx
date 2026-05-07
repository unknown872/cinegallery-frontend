import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import ImageUpload from '../components/ImageUpload';
import RatingInput from '../components/RatingSlider';
import { seriesApi } from '../api/series';
import { useGenres } from '../hooks/useGenres';
import { formatGenre } from '../utils/format';

const AddSerie = () => {
  const navigate = useNavigate();
  const { genres: availableGenres, loading: genresLoading } = useGenres();

  const [formData, setFormData] = useState({
    titre: '',
    description: '',
    genres: [],
    saisons: 1,
    note: '',
    image: null,
  });
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState(null);
  const [loading, setLoading] = useState(false);

  const updateField = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  const toggleGenre = (genre) => {
    setFormData((prev) => {
      const isSelected = prev.genres.includes(genre);
      return {
        ...prev,
        genres: isSelected
          ? prev.genres.filter((g) => g !== genre)
          : [...prev.genres, genre],
      };
    });
    setErrors((prev) => ({ ...prev, genres: undefined }));
  };

  const validate = () => {
    const e = {};
    if (!formData.titre.trim()) e.titre = 'Titre requis';
    // description : facultative, pas de validation
    if (formData.genres.length === 0) e.genres = 'Choisissez au moins un genre';
    
    const noteNum = Number(formData.note);
    if (formData.note === '' || isNaN(noteNum)) {
      e.note = 'Note requise';
    } else if (noteNum < 0 || noteNum > 5) {
      e.note = 'La note doit être entre 0 et 5';
    }
    
    if (!formData.saisons || formData.saisons < 1) e.saisons = 'Au moins 1 saison';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (ev) => {
    ev.preventDefault();
    setSubmitError(null);

    if (!validate()) return;

    setLoading(true);
    try {
      const data = new FormData();
      data.append('titre', formData.titre.trim());
      
      // description facultative : on n'envoie que si renseignée
      if (formData.description.trim()) {
        data.append('description', formData.description.trim());
      }
      
      data.append('saisons', formData.saisons);
      data.append('note', formData.note);

      formData.genres.forEach((g) => data.append('genre[]', g));

      if (formData.image) {
        data.append('image', formData.image);
      }

      await seriesApi.create(data);
      navigate('/', { replace: true });
    } catch (err) {
      setSubmitError(
        err.response?.data?.msg || "Impossible de créer l'œuvre. Réessayez."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen grain">
      <Navbar />

      <section className="border-b border-cream/10">
        <div className="max-w-5xl mx-auto px-8 py-16">
          <div className="editorial-number mb-6">— NOUVELLE ENTRÉE / 001</div>
          <h1 className="heading-display text-5xl md:text-7xl text-balance">
            Ajoutez une<br />
            <span className="accent-serif text-ocre">œuvre</span> à l'archive.
          </h1>
          <p className="mt-6 text-cream-dim max-w-xl">
            Partagez un film ou une série qui mérite d'être retenu. 
            Soyez précis, soyez juste.
          </p>
        </div>
      </section>

      <main className="max-w-5xl mx-auto px-8 py-16">
        <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-4">
            <ImageUpload
              value={formData.image}
              onChange={(file) => updateField('image', file)}
              error={errors.image}
            />
          </div>

          <div className="lg:col-span-8 space-y-10">
            {/* Titre */}
            <div>
              <label className="block font-mono text-xs text-cream-muted tracking-widest uppercase mb-3">
                Titre
              </label>
              <input
                type="text"
                value={formData.titre}
                onChange={(e) => updateField('titre', e.target.value)}
                placeholder="Ex. : Le Comte de Monte-Cristo"
                className="w-full bg-transparent border-b border-cream/20 focus:border-blood text-cream placeholder:text-cream-muted py-3 outline-none transition-colors font-display text-2xl"
              />
              {errors.titre && (
                <p className="mt-2 font-mono text-xs text-blood uppercase tracking-widest">
                  — {errors.titre}
                </p>
              )}
            </div>

            {/* Description (facultative) */}
            <div>
              <div className="flex items-baseline justify-between mb-3">
                <label className="font-mono text-xs text-cream-muted tracking-widest uppercase">
                  Description
                </label>
                <span className="font-mono text-xs text-cream-muted italic">
                  Facultatif
                </span>
              </div>
              <textarea
                value={formData.description}
                onChange={(e) => updateField('description', e.target.value)}
                placeholder="Synopsis, contexte, ce qui rend cette œuvre singulière…"
                rows={5}
                className="w-full bg-transparent border-b border-cream/20 focus:border-blood text-cream placeholder:text-cream-muted py-3 outline-none transition-colors resize-none leading-relaxed"
              />
            </div>

            {/* Genres */}
            <div>
              <div className="flex items-baseline justify-between mb-3">
                <label className="font-mono text-xs text-cream-muted tracking-widest uppercase">
                  Genres
                </label>
                <span className="font-mono text-xs text-cream-muted">
                  {formData.genres.length > 0
                    ? `${formData.genres.length} sélectionné${formData.genres.length > 1 ? 's' : ''}`
                    : 'Plusieurs possibles'}
                </span>
              </div>

              {genresLoading ? (
                <div className="flex flex-wrap gap-2">
                  {Array.from({ length: 6 }).map((_, i) => (
                    <div
                      key={i}
                      className="h-7 w-20 bg-ink-800 animate-pulse"
                    />
                  ))}
                </div>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {availableGenres.map((g) => {
                    const active = formData.genres.includes(g);
                    return (
                      <button
                        key={g}
                        type="button"
                        onClick={() => toggleGenre(g)}
                        className={`group inline-flex items-center gap-2 px-3 py-1.5 text-xs font-mono uppercase tracking-widest border transition-all duration-200 ${
                          active
                            ? 'bg-blood border-blood text-cream'
                            : 'border-cream/20 text-cream-dim hover:border-cream/60 hover:text-cream'
                        }`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full transition-colors ${
                            active ? 'bg-cream' : 'bg-cream/30'
                          }`}
                        />
                        {formatGenre(g)}
                      </button>
                    );
                  })}
                </div>
              )}

              {errors.genres && (
                <p className="mt-3 font-mono text-xs text-blood uppercase tracking-widest">
                  — {errors.genres}
                </p>
              )}
            </div>

            {/* Saisons */}
            <div>
              <label className="block font-mono text-xs text-cream-muted tracking-widest uppercase mb-3">
                Nombre de saisons
              </label>
              <div className="flex items-center gap-4">
                <button
                  type="button"
                  onClick={() =>
                    updateField('saisons', Math.max(1, Number(formData.saisons) - 1))
                  }
                  className="w-10 h-10 border border-cream/20 hover:border-blood hover:text-blood text-cream transition-colors"
                >
                  −
                </button>
                <input
                  type="number"
                  min="1"
                  value={formData.saisons}
                  onChange={(e) =>
                    updateField('saisons', Math.max(1, Number(e.target.value) || 1))
                  }
                  className="w-16 bg-transparent text-center font-display text-3xl font-semibold text-cream focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => updateField('saisons', Number(formData.saisons) + 1)}
                  className="w-10 h-10 border border-cream/20 hover:border-blood hover:text-blood text-cream transition-colors"
                >
                  +
                </button>
                <span className="font-mono text-xs text-cream-muted uppercase tracking-widest ml-2">
                  {Number(formData.saisons) > 1 ? 'saisons' : 'saison'}
                </span>
              </div>
              <p className="mt-2 font-mono text-[10px] text-cream-muted uppercase tracking-widest">
                — Indiquez 1 pour un film
              </p>
              {errors.saisons && (
                <p className="mt-2 font-mono text-xs text-blood uppercase tracking-widest">
                  — {errors.saisons}
                </p>
              )}
            </div>

            {/* Note */}
            <div>
              <RatingInput
                value={formData.note}
                onChange={(v) => updateField('note', v)}
                max={5}
              />
              {errors.note && (
                <p className="mt-2 font-mono text-xs text-blood uppercase tracking-widest">
                  — {errors.note}
                </p>
              )}
            </div>

            {submitError && (
              <div className="border-l-2 border-blood pl-4 py-2 text-sm text-cream-dim animate-fade-in">
                <span className="font-mono text-xs text-blood uppercase tracking-widest mr-2">
                  Erreur
                </span>
                {submitError}
              </div>
            )}

            <div className="flex items-center gap-4 pt-6 border-t border-cream/10">
              <button
                type="submit"
                disabled={loading}
                className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? 'Publication en cours…' : "Publier l'œuvre"}
              </button>
              <Link to="/" className="btn-ghost">
                Annuler
              </Link>
            </div>
          </div>
        </form>
      </main>
    </div>
  );
};

export default AddSerie;
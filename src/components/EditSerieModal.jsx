import { useState, useEffect } from 'react';
import Modal from './Modal';
import ImageUpload from './ImageUpload';
import RatingInput from './RatingSlider';
import { seriesApi } from '../api/series';
import { useGenres } from '../hooks/useGenres';
import { formatGenre } from '../utils/format';
import { getImageUrl } from '../api/client';

const EditSerieModal = ({ open, onClose, serie, onUpdated }) => {
  const { genres: availableGenres, loading: genresLoading } = useGenres();

  const [formData, setFormData] = useState({
    titre: '',
    description: '',
    genres: [],
    saisons: 1,
    note: '',
    image: null, // Si null, on garde l'image existante
  });
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState(null);
  const [loading, setLoading] = useState(false);

  // Pré-remplir le formulaire à l'ouverture
  useEffect(() => {
    if (open && serie) {
      setFormData({
        titre: serie.titre || '',
        description: serie.description || '',
        genres: Array.isArray(serie.genre)
          ? [...serie.genre]
          : typeof serie.genre === 'string'
          ? [serie.genre]
          : [],
        saisons: serie.saisons || 1,
        note: serie.note ?? '',
        image: null,
      });
      setErrors({});
      setSubmitError(null);
    }
  }, [open, serie]);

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
    if (formData.genres.length === 0) e.genres = 'Au moins un genre';

    const noteNum = Number(formData.note);
    if (formData.note === '' || isNaN(noteNum)) {
      e.note = 'Note requise';
    } else if (noteNum < 0 || noteNum > 5) {
      e.note = 'Entre 0 et 5';
    }

    if (!formData.saisons || formData.saisons < 1) e.saisons = 'Au moins 1';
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
      data.append('description', formData.description.trim());
      data.append('saisons', formData.saisons);
      data.append('note', formData.note);
      formData.genres.forEach((g) => data.append('genre[]', g));
      if (formData.image) {
        data.append('image', formData.image);
      }

      const updated = await seriesApi.update(serie._id, data);
      onUpdated?.(updated);
      onClose();
    } catch (err) {
      setSubmitError(
        err.response?.data?.msg || 'Impossible de mettre à jour. Réessayez.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal open={open} onClose={loading ? () => {} : onClose} size="lg">
      <div className="p-8 lg:p-10">
        {/* Header */}
        <div className="flex items-start justify-between mb-8 pb-6 border-b border-cream/10">
          <div>
            <div className="editorial-number mb-2">— ÉDITION</div>
            <h2 className="font-display text-3xl font-bold text-balance">
              Modifier l'œuvre
            </h2>
          </div>
          <button
            onClick={onClose}
            disabled={loading}
            aria-label="Fermer"
            className="text-cream-muted hover:text-blood transition-colors p-2 -m-2"
          >
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-12 gap-8">
          {/* Image */}
          <div className="md:col-span-4">
            <ImageUpload
              value={formData.image}
              onChange={(file) => updateField('image', file)}
              error={errors.image}
            />
            {!formData.image && serie?.image && (
              <div className="mt-4">
                <p className="font-mono text-[10px] text-cream-muted uppercase tracking-widest mb-2">
                  — Image actuelle
                </p>
                <img
                  src={getImageUrl(serie.image)}
                  alt="Actuelle"
                  className="w-full max-w-xs aspect-[2/3] object-cover border border-cream/10"
                />
                <p className="font-mono text-[10px] text-cream-muted mt-2">
                  Déposez une nouvelle image pour la remplacer
                </p>
              </div>
            )}
          </div>

          {/* Champs */}
          <div className="md:col-span-8 space-y-6">
            {/* Titre */}
            <div>
              <label className="block font-mono text-xs text-cream-muted tracking-widest uppercase mb-2">
                Titre
              </label>
              <input
                type="text"
                value={formData.titre}
                onChange={(e) => updateField('titre', e.target.value)}
                className="w-full bg-transparent border-b border-cream/20 focus:border-blood text-cream py-2 outline-none transition-colors font-display text-xl"
              />
              {errors.titre && (
                <p className="mt-1 font-mono text-xs text-blood uppercase tracking-widest">
                  — {errors.titre}
                </p>
              )}
            </div>

            {/* Description */}
            <div>
              <div className="flex items-baseline justify-between mb-2">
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
                rows={3}
                className="w-full bg-transparent border-b border-cream/20 focus:border-blood text-cream py-2 outline-none transition-colors resize-none leading-relaxed"
              />
            </div>

            {/* Genres */}
            <div>
              <div className="flex items-baseline justify-between mb-2">
                <label className="font-mono text-xs text-cream-muted tracking-widest uppercase">
                  Genres
                </label>
                <span className="font-mono text-xs text-cream-muted">
                  {formData.genres.length} sélectionné{formData.genres.length > 1 ? 's' : ''}
                </span>
              </div>
              {genresLoading ? (
                <div className="text-cream-muted font-mono text-xs">Chargement…</div>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {availableGenres.map((g) => {
                    const active = formData.genres.includes(g);
                    return (
                      <button
                        key={g}
                        type="button"
                        onClick={() => toggleGenre(g)}
                        className={`px-3 py-1.5 text-xs font-mono uppercase tracking-widest border transition-all ${
                          active
                            ? 'bg-blood border-blood text-cream'
                            : 'border-cream/20 text-cream-dim hover:border-cream/60 hover:text-cream'
                        }`}
                      >
                        {formatGenre(g)}
                      </button>
                    );
                  })}
                </div>
              )}
              {errors.genres && (
                <p className="mt-2 font-mono text-xs text-blood uppercase tracking-widest">
                  — {errors.genres}
                </p>
              )}
            </div>

            {/* Saisons + Note */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div>
                <label className="block font-mono text-xs text-cream-muted tracking-widest uppercase mb-2">
                  Saisons
                </label>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => updateField('saisons', Math.max(1, Number(formData.saisons) - 1))}
                    className="w-9 h-9 border border-cream/20 hover:border-blood hover:text-blood text-cream transition-colors"
                  >
                    −
                  </button>
                  <input
                    type="number"
                    min="1"
                    value={formData.saisons}
                    onChange={(e) => updateField('saisons', Math.max(1, Number(e.target.value) || 1))}
                    className="w-14 bg-transparent text-center font-display text-2xl font-semibold text-cream focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => updateField('saisons', Number(formData.saisons) + 1)}
                    className="w-9 h-9 border border-cream/20 hover:border-blood hover:text-blood text-cream transition-colors"
                  >
                    +
                  </button>
                </div>
                {errors.saisons && (
                  <p className="mt-1 font-mono text-xs text-blood uppercase tracking-widest">
                    — {errors.saisons}
                  </p>
                )}
              </div>

              <div>
                <RatingInput
                  value={formData.note}
                  onChange={(v) => updateField('note', v)}
                  max={5}
                />
                {errors.note && (
                  <p className="mt-1 font-mono text-xs text-blood uppercase tracking-widest">
                    — {errors.note}
                  </p>
                )}
              </div>
            </div>

            {submitError && (
              <div className="border-l-2 border-blood pl-4 py-2 text-sm text-cream-dim animate-fade-in">
                <span className="font-mono text-xs text-blood uppercase tracking-widest mr-2">
                  Erreur
                </span>
                {submitError}
              </div>
            )}

            {/* Actions */}
            <div className="flex flex-col-reverse sm:flex-row gap-3 sm:justify-end pt-6 border-t border-cream/10">
              <button
                type="button"
                onClick={onClose}
                disabled={loading}
                className="btn-ghost disabled:opacity-50"
              >
                Annuler
              </button>
              <button
                type="submit"
                disabled={loading}
                className="btn-primary disabled:opacity-50"
              >
                {loading ? 'Enregistrement…' : 'Enregistrer'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </Modal>
  );
};

export default EditSerieModal;
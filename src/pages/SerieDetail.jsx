import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import EditSerieModal from '../components/EditSerieModal';
import ConfirmDeleteModal from '../components/ConfirmDeleteModal';
import { seriesApi } from '../api/series';
import { getImageUrl } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useFavorites } from '../context/FavoritesContext';
import { formatGenre } from '../utils/format';

const SerieDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const { isFavorite, toggleFavorite } = useFavorites();

  const [serie, setSerie] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [favBusy, setFavBusy] = useState(false);

  // Modales
  const [editing, setEditing] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const fetchSerie = async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await seriesApi.getOne(id);
        if (!cancelled) setSerie(data);
      } catch (err) {
        if (!cancelled) {
          setError(
            err.response?.status === 404
              ? "Cette œuvre n'existe pas ou a été supprimée."
              : 'Impossible de charger les détails.'
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    fetchSerie();
    return () => {
      cancelled = true;
    };
  }, [id]);

  // Helper genres
  const getSerieGenres = (s) => {
    if (!s) return [];
    if (Array.isArray(s.genre)) return s.genre;
    if (Array.isArray(s.genres)) return s.genres;
    if (typeof s.genre === 'string') return [s.genre];
    return [];
  };

  const handleToggleFavorite = async () => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    if (favBusy) return;
    setFavBusy(true);
    try {
      await toggleFavorite(serie);
    } catch (err) {
      console.error(err);
    } finally {
      setFavBusy(false);
    }
  };

  const handleUpdated = (updated) => {
    setSerie((prev) => ({ ...prev, ...updated }));
  };

  const handleDelete = async () => {
    await seriesApi.remove(serie._id);
    navigate('/profile');
  };

  // Vérifie si l'utilisateur est l'auteur
  // serie.user peut être un ObjectId (string) ou un objet populé { _id, prenom }
  const isOwner =
    user &&
    serie &&
    (typeof serie.user === 'string'
      ? serie.user === user._id
      : serie.user?._id === user._id);

  // États de chargement / erreur
  if (loading) {
    return (
      <div className="min-h-screen grain flex flex-col">
        <Navbar />
        <main className="flex-1 flex items-center justify-center">
          <div className="font-mono text-xs text-cream-muted tracking-widest uppercase animate-pulse">
            — Chargement de l'œuvre
          </div>
        </main>
      </div>
    );
  }

  if (error || !serie) {
    return (
      <div className="min-h-screen grain flex flex-col">
        <Navbar />
        <main className="flex-1 flex items-center justify-center px-4">
          <div className="text-center max-w-md">
            <div className="editorial-number mb-4 text-blood">— ERREUR 404</div>
            <h1 className="font-display text-4xl sm:text-5xl font-bold mb-4 text-balance">
              Œuvre introuvable
            </h1>
            <p className="text-cream-dim mb-8">
              {error || "Cette œuvre n'existe pas ou a été supprimée."}
            </p>
            <Link to="/" className="btn-primary inline-flex">
              Retour au catalogue
            </Link>
          </div>
        </main>
      </div>
    );
  }

  const fav = isFavorite(serie._id);
  const genres = getSerieGenres(serie);
  const note = Number(serie.note) || 0;
  const notePercent = (note / 5) * 100;
  const imageUrl = getImageUrl(serie.image);

  // Date d'ajout formatée
  const addedDate = serie.createdAt
    ? new Date(serie.createdAt).toLocaleDateString('fr-FR', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      })
    : null;

  return (
    <div className="min-h-screen grain">
      <Navbar />

      {/* Fil d'Ariane */}
      <div className="border-b border-cream/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8 py-4">
          <div className="flex items-center gap-2 font-mono text-[10px] sm:text-xs text-cream-muted uppercase tracking-widest">
            <Link to="/" className="hover:text-cream transition-colors">
              Catalogue
            </Link>
            <span className="text-cream/20">/</span>
            <span className="text-cream truncate">{serie.titre}</span>
          </div>
        </div>
      </div>

      {/* Hero détail */}
      <section className="border-b border-cream/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8 py-10 sm:py-16">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 lg:gap-12">
            {/* Affiche */}
            <div className="md:col-span-5 lg:col-span-4">
              <div className="aspect-[2/3] bg-ink-800 overflow-hidden border border-cream/10 max-w-xs mx-auto md:max-w-none md:mx-0">
                {imageUrl ? (
                  <img
                    src={imageUrl}
                    alt={serie.titre}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-cream-muted font-mono text-xs uppercase tracking-widest">
                    Sans visuel
                  </div>
                )}
              </div>

              {/* Infos secondaires sous l'affiche */}
              <div className="mt-6 space-y-3 font-mono text-[10px] sm:text-xs text-cream-muted uppercase tracking-widest">
                {addedDate && (
                  <div className="flex items-center justify-between border-b border-cream/10 pb-2">
                    <span>— Ajouté le</span>
                    <span className="text-cream">{addedDate}</span>
                  </div>
                )}
                {serie.user?.prenom && (
                  <div className="flex items-center justify-between border-b border-cream/10 pb-2">
                    <span>— Par</span>
                    <span className="text-cream">{serie.user.prenom}</span>
                  </div>
                )}
                <div className="flex items-center justify-between">
                  <span>— Saisons</span>
                  <span className="text-cream">{serie.saisons}</span>
                </div>
              </div>
            </div>

            {/* Infos principales */}
            <div className="md:col-span-7 lg:col-span-8">
              {/* Numéro + favori actif */}
              <div className="flex items-center justify-between mb-4 sm:mb-6">
                <div className="editorial-number">— FICHE / DÉTAIL</div>
                {fav && (
                  <span className="font-mono text-[10px] text-blood uppercase tracking-widest border border-blood/30 px-2 py-1">
                    ♥ Dans vos favoris
                  </span>
                )}
              </div>

              {/* Genres en haut */}
              {genres.length > 0 && (
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-[10px] sm:text-xs text-cream-muted uppercase tracking-widest mb-4 sm:mb-6">
                  {genres.map((g, idx) => (
                    <span key={`${g}-${idx}`} className="inline-flex items-center gap-2">
                      {idx > 0 && <span className="text-cream/20">·</span>}
                      <span className="text-blood">{formatGenre(g)}</span>
                    </span>
                  ))}
                </div>
              )}

              {/* Titre */}
              <h1 className="heading-display text-4xl sm:text-5xl md:text-6xl lg:text-7xl text-balance mb-6 sm:mb-8">
                {serie.titre}
              </h1>

              {/* Note avec barre */}
              <div className="mb-8 sm:mb-10 max-w-md">
                <div className="flex items-baseline justify-between mb-3">
                  <span className="font-mono text-[10px] sm:text-xs text-cream-muted uppercase tracking-widest">
                    — Note
                  </span>
                  <div className="flex items-baseline gap-1">
                    <span className="font-display text-4xl sm:text-5xl font-bold text-ocre tabular-nums">
                      {note.toFixed(1)}
                    </span>
                    <span className="font-mono text-xs text-cream-muted">/ 5</span>
                  </div>
                </div>
                <div className="h-1 bg-ink-800 relative overflow-hidden">
                  <div
                    className="absolute inset-y-0 left-0 bg-ocre transition-all duration-700"
                    style={{ width: `${notePercent}%` }}
                  />
                </div>
              </div>

              {/* Description */}
              {serie.description ? (
                <div className="mb-8 sm:mb-10">
                  <div className="font-mono text-[10px] sm:text-xs text-cream-muted uppercase tracking-widest mb-3">
                    — Synopsis
                  </div>
                  <p className="text-base sm:text-lg text-cream-dim leading-relaxed text-balance whitespace-pre-line">
                    {serie.description}
                  </p>
                </div>
              ) : (
                <div className="mb-8 sm:mb-10 italic font-serif text-cream-muted">
                  Aucune description fournie.
                </div>
              )}

              {/* Actions */}
              <div className="flex flex-wrap gap-3 pt-6 border-t border-cream/10">
                <button
                  onClick={handleToggleFavorite}
                  disabled={favBusy}
                  className={`inline-flex items-center gap-2 px-4 sm:px-6 py-3 font-medium tracking-wide uppercase text-sm transition-colors duration-300 disabled:opacity-50 ${
                    fav
                      ? 'bg-blood hover:bg-blood-dark text-cream'
                      : 'border border-cream/30 hover:border-blood hover:text-blood text-cream'
                  }`}
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 24 24"
                    fill={fav ? 'currentColor' : 'none'}
                    stroke="currentColor"
                    strokeWidth="1.8"
                    className="w-4 h-4"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M12 21s-7-4.5-9.5-9C.5 8 3 4 7 4c2 0 3.5 1 5 3 1.5-2 3-3 5-3 4 0 6.5 4 4.5 8C19 16.5 12 21 12 21z"
                    />
                  </svg>
                  {fav ? 'Retirer des favoris' : 'Ajouter aux favoris'}
                </button>

                {/* Boutons propriétaire */}
                {isOwner && (
                  <>
                    <button
                      onClick={() => setEditing(true)}
                      className="btn-ghost"
                    >
                      Modifier
                    </button>
                    <button
                      onClick={() => setDeleting(true)}
                      className="inline-flex items-center justify-center border border-cream/30 hover:border-blood hover:text-blood text-cream-dim font-medium px-4 sm:px-6 py-3 transition-colors duration-300 tracking-wide uppercase text-sm"
                    >
                      Supprimer
                    </button>
                  </>
                )}

                <Link to="/" className="btn-ghost">
                  ← Retour
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Bloc "Fiche technique" */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8 py-12 sm:py-16">
        <div className="editorial-number mb-6">— FICHE TECHNIQUE</div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 sm:gap-8 border-t border-cream/10 pt-8">
          <div>
            <div className="font-mono text-[10px] text-cream-muted uppercase tracking-widest mb-2">
              — Titre
            </div>
            <div className="font-display font-semibold text-cream text-balance">
              {serie.titre}
            </div>
          </div>
          <div>
            <div className="font-mono text-[10px] text-cream-muted uppercase tracking-widest mb-2">
              — Format
            </div>
            <div className="font-display font-semibold text-cream">
              {Number(serie.saisons) >= 1
                ? `Série · ${serie.saisons} ${serie.saisons > 1 ? 'saisons' : 'saison'}`
                : 'Film'}
            </div>
          </div>
          <div>
            <div className="font-mono text-[10px] text-cream-muted uppercase tracking-widest mb-2">
              — Note
            </div>
            <div className="font-display font-semibold text-ocre">
              {note.toFixed(1)} / 5
            </div>
          </div>
          <div>
            <div className="font-mono text-[10px] text-cream-muted uppercase tracking-widest mb-2">
              — Genres
            </div>
            <div className="font-display font-semibold text-cream text-sm">
              {genres.length > 0
                ? genres.map(formatGenre).join(', ')
                : '—'}
            </div>
          </div>
        </div>
      </section>

      <Footer />

      {/* Modales */}
      {isOwner && (
        <>
          <EditSerieModal
            open={editing}
            serie={serie}
            onClose={() => setEditing(false)}
            onUpdated={handleUpdated}
          />
          <ConfirmDeleteModal
            open={deleting}
            serie={serie}
            onClose={() => setDeleting(false)}
            onConfirm={handleDelete}
          />
        </>
      )}
    </div>
  );
};

export default SerieDetail;
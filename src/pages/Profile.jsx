import { useEffect, useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Avatar from '../components/Avatar';
import EditSerieModal from '../components/EditSerieModal';
import ConfirmDeleteModal from '../components/ConfirmDeleteModal';
import { useAuth } from '../context/AuthContext';
import { seriesApi } from '../api/series';
import { getImageUrl } from '../api/client';
import { formatGenre } from '../utils/format';

const Profile = () => {
  const { user } = useAuth();
  const [series, setSeries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // États des modales
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);

  useEffect(() => {
    const fetchMine = async () => {
      try {
        const data = await seriesApi.getMine();
        setSeries(data);
      } catch (err) {
        setError('Impossible de charger vos œuvres');
      } finally {
        setLoading(false);
      }
    };
    fetchMine();
  }, []);

  // Stats
  const stats = useMemo(() => {
    const total = series.length;
    const totalSaisons = series.reduce((sum, s) => sum + (Number(s.saisons) || 0), 0);
    const avgNote =
      total > 0
        ? series.reduce((sum, s) => sum + (Number(s.note) || 0), 0) / total
        : 0;
    return { total, totalSaisons, avgNote };
  }, [series]);

  const memberSince = user?.createdAt
    ? new Date(user.createdAt).toLocaleDateString('fr-FR', {
        month: 'long',
        year: 'numeric',
      })
    : null;

  const handleUpdated = (updated) => {
    setSeries((prev) => prev.map((s) => (s._id === updated._id ? { ...s, ...updated } : s)));
  };

  const handleDelete = async () => {
    if (!deleting) return;
    await seriesApi.remove(deleting._id);
    setSeries((prev) => prev.filter((s) => s._id !== deleting._id));
  };

  const getSerieGenres = (serie) => {
    if (Array.isArray(serie.genre)) return serie.genre;
    if (typeof serie.genre === 'string') return [serie.genre];
    return [];
  };

  if (!user) return null;

  return (
    <div className="min-h-screen grain">
      <Navbar />

      {/* Hero profil */}
      <section className="border-b border-cream/10">
        <div className="max-w-7xl mx-auto px-8 py-16">
          <div className="editorial-number mb-8">— DOSSIER MEMBRE</div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
            {/* Identité */}
            <div className="lg:col-span-7 flex items-end gap-6">
              <Avatar user={user} size="xl" />
              <div>
                <h1 className="heading-display text-5xl md:text-7xl text-balance leading-none">
                  {user.prenom}<br />
                  <span className="accent-serif text-ocre">{user.nom}</span>
                </h1>
                <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 font-mono text-xs text-cream-muted uppercase tracking-widest">
                  <span>{user.email}</span>
                  {memberSince && (
                    <>
                      <span className="text-cream/20">·</span>
                      <span>Membre depuis {memberSince}</span>
                    </>
                  )}
                </div>
              </div>
            </div>

            {/* Stats */}
            <div className="lg:col-span-5 grid grid-cols-3 gap-4 lg:border-l lg:border-cream/10 lg:pl-8">
              <div>
                <div className="font-display text-4xl font-bold text-blood tabular-nums">
                  {stats.total}
                </div>
                <div className="font-mono text-[10px] text-cream-muted uppercase tracking-widest mt-1">
                  Œuvre{stats.total > 1 ? 's' : ''} publiée{stats.total > 1 ? 's' : ''}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Liste des œuvres */}
      <main className="max-w-7xl mx-auto px-8 py-16">
        <div className="flex items-center justify-between mb-10">
          <div>
            <div className="editorial-number mb-2">— MES PUBLICATIONS</div>
            <h2 className="font-display text-3xl font-bold">
              Vos œuvres
            </h2>
          </div>
          <Link to="/add" className="btn-primary">
            Ajouter
          </Link>
        </div>

        {loading && (
          <div className="space-y-4">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="h-40 bg-ink-800 animate-pulse" />
            ))}
          </div>
        )}

        {error && (
          <div className="text-center py-16">
            <p className="text-cream-dim">{error}</p>
          </div>
        )}

        {!loading && !error && series.length === 0 && (
          <div className="text-center py-24 border border-dashed border-cream/10">
            <div className="editorial-number mb-3">— VIDE</div>
            <p className="font-display text-3xl mb-3">Aucune publication.</p>
            <p className="text-cream-dim mb-8">
              Partagez votre première œuvre avec la communauté.
            </p>
            <Link to="/add" className="btn-primary">
              Ajouter une œuvre
            </Link>
          </div>
        )}

        {!loading && !error && series.length > 0 && (
          <div className="divide-y divide-cream/10 border-t border-b border-cream/10">
            {series.map((serie, i) => {
              const genres = getSerieGenres(serie);
              return (
                <article
                  key={serie._id}
                  className="grid grid-cols-12 gap-4 md:gap-6 py-6 group hover:bg-cream/[0.02] transition-colors px-2 -mx-2"
                >
                  {/* Numéro */}
                  <div className="col-span-12 md:col-span-1 font-mono text-xs text-cream-muted tracking-widest pt-1">
                    N°{String(i + 1).padStart(3, '0')}
                  </div>

                  {/* Image */}
                  <div className="col-span-3 md:col-span-2">
                    <div className="aspect-[2/3] bg-ink-800 overflow-hidden">
                      {serie.image && (
                        <img
                          src={getImageUrl(serie.image)}
                          alt={serie.titre}
                          className="w-full h-full object-cover"
                        />
                      )}
                    </div>
                  </div>

                  {/* Infos */}
                  <div className="col-span-9 md:col-span-6 flex flex-col justify-center">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-[10px] text-cream-muted uppercase tracking-widest mb-2">
                      {genres.map((g, idx) => (
                        <span key={`${g}-${idx}`} className="inline-flex items-center gap-2">
                          {idx > 0 && <span className="text-cream/20">·</span>}
                          <span>{formatGenre(g)}</span>
                        </span>
                      ))}
                      {serie.saisons && (
                        <span className="inline-flex items-center gap-2">
                          {genres.length > 0 && <span className="text-cream/20">·</span>}
                          <span>
                            {serie.saisons} {Number(serie.saisons) > 1 ? 'saisons' : 'saison'}
                          </span>
                        </span>
                      )}
                    </div>
                    <h3 className="font-display text-2xl font-semibold leading-tight text-balance mb-2 group-hover:text-blood transition-colors">
                      {serie.titre}
                    </h3>
                    {serie.description && (
                      <p className="text-sm text-cream-dim line-clamp-2">
                        {serie.description}
                      </p>
                    )}
                  </div>

                  {/* Note */}
                  <div className="col-span-6 md:col-span-1 flex md:flex-col items-center md:items-end justify-center md:justify-center gap-1">
                    <div className="font-display text-3xl font-bold text-ocre tabular-nums">
                      {Number(serie.note).toFixed(1)}
                    </div>
                    <div className="font-mono text-[10px] text-cream-muted uppercase tracking-widest">
                      / 5
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="col-span-6 md:col-span-2 flex items-center justify-end gap-2">
                    <button
                      onClick={() => setEditing(serie)}
                      className="px-3 py-2 border border-cream/20 hover:border-cream hover:text-cream text-cream-dim text-xs font-mono uppercase tracking-widest transition-colors"
                    >
                      Modifier
                    </button>
                    <button
                      onClick={() => setDeleting(serie)}
                      className="px-3 py-2 border border-cream/20 hover:border-blood hover:text-blood text-cream-dim text-xs font-mono uppercase tracking-widest transition-colors"
                      aria-label="Supprimer"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="1.5">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" />
                      </svg>
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </main>

      {/* Modales */}
      <EditSerieModal
        open={!!editing}
        serie={editing}
        onClose={() => setEditing(null)}
        onUpdated={handleUpdated}
      />
      <ConfirmDeleteModal
        open={!!deleting}
        serie={deleting}
        onClose={() => setDeleting(null)}
        onConfirm={handleDelete}
      />
    </div>
  );
};

export default Profile;
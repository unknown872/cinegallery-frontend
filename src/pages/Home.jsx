import { useEffect, useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import SerieCard from '../components/SerieCard';
import FilterDropdown from '../components/FilterDropdown';
import { seriesApi } from '../api/series';
import { useAuth } from '../context/AuthContext';
import { useGenres } from '../hooks/useGenres';
import { formatGenre } from '../utils/format';
import Footer from '../components/Footer';

const NOTE_OPTIONS = [
  { value: 0, label: 'Toutes' },
  { value: 1, label: '★ 1+' },
  { value: 2, label: '★ 2+' },
  { value: 3, label: '★ 3+' },
  { value: 4, label: '★ 4+' },
  { value: 4.5, label: '★ 4.5+' },
];

const SORT_OPTIONS = [
  { value: 'recent', label: 'Récentes' },
  { value: 'note_desc', label: 'Mieux notées' },
  { value: 'alpha', label: 'A → Z' },
];

const Home = () => {
  const { isAuthenticated } = useAuth();
  const { genres: availableGenres } = useGenres();
  const [series, setSeries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [search, setSearch] = useState('');
  const [activeGenre, setActiveGenre] = useState('TOUS');
  const [minNote, setMinNote] = useState(0);
  const [sortBy, setSortBy] = useState('recent');

  useEffect(() => {
    const fetchSeries = async () => {
      try {
        const data = await seriesApi.getAll();
        setSeries(data);
      } catch (err) {
        setError('Impossible de charger le catalogue');
      } finally {
        setLoading(false);
      }
    };
    fetchSeries();
  }, []);

  const getSerieGenres = (serie) => {
    if (Array.isArray(serie.genres)) return serie.genres;
    if (Array.isArray(serie.genre)) return serie.genre;
    if (typeof serie.genre === 'string') return [serie.genre];
    return [];
  };

  // Options du dropdown genre construites à partir de l'API
  const genreOptions = useMemo(() => {
    return [
      { value: 'TOUS', label: 'Tous' },
      ...availableGenres.map((g) => ({ value: g, label: formatGenre(g) })),
    ];
  }, [availableGenres]);

  // Filtrage + tri
  const filtered = useMemo(() => {
    let result = series.filter((s) => {
      const searchLower = search.trim().toLowerCase();
      const matchSearch =
        !searchLower ||
        s.titre?.toLowerCase().includes(searchLower) ||
        s.description?.toLowerCase().includes(searchLower);

      const serieGenres = getSerieGenres(s);
      const matchGenre =
        activeGenre === 'TOUS' || serieGenres.includes(activeGenre);

      const note = Number(s.note) || 0;
      const matchNote = note >= minNote;

      return matchSearch && matchGenre && matchNote;
    });

    if (sortBy === 'note_desc') {
      result = [...result].sort((a, b) => (Number(b.note) || 0) - (Number(a.note) || 0));
    } else if (sortBy === 'alpha') {
      result = [...result].sort((a, b) =>
        (a.titre || '').localeCompare(b.titre || '', 'fr', { sensitivity: 'base' })
      );
    } else if (sortBy === 'recent') {
      result = [...result].sort((a, b) => {
        const dateA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
        const dateB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
        if (dateA && dateB) return dateB - dateA;
        return (b._id || '').localeCompare(a._id || '');
      });
    }

    return result;
  }, [series, search, activeGenre, minNote, sortBy]);

  const hasActiveFilters =
    search.trim() !== '' || activeGenre !== 'TOUS' || minNote > 0 || sortBy !== 'recent';

  const resetFilters = () => {
    setSearch('');
    setActiveGenre('TOUS');
    setMinNote(0);
    setSortBy('recent');
  };

  return (
    <div className="min-h-screen grain">
      <Navbar />

      {/* Hero */}
      <section className="border-b border-cream/10">
        <div className="max-w-7xl mx-auto px-8 py-20 lg:py-28">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
            <div className="lg:col-span-8">
              <div className="editorial-number mb-6">
                — CATALOGUE / {String(series.length).padStart(3, '0')}
              </div>
              <h1 className="heading-display text-6xl md:text-8xl text-balance">
                Le cinéma,<br />
                <span className="accent-serif text-ocre">archivé</span> avec<br />
                précision.
              </h1>
            </div>
            <div className="lg:col-span-4 lg:text-right">
              <p className="text-cream-dim leading-relaxed max-w-sm lg:ml-auto">
                Une bibliothèque vivante de films et séries, partagée par des cinéphiles.
              </p>
              {isAuthenticated && (
                <Link to="/add" className="btn-primary mt-6 inline-flex">
                  Ajouter une œuvre
                </Link>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Barre de filtres compacte (1 seule ligne) */}
      <section className="border-b border-cream/10 sticky top-[72px] z-30 bg-ink-950/95 backdrop-blur-md shadow-[0_4px_16px_-8px_rgba(0,0,0,0.6)]">
        <div className="max-w-7xl mx-auto px-8 py-3 flex items-center gap-3 flex-wrap">
          {/* Recherche */}
          <div className="flex-1 min-w-[200px] max-w-sm relative">
            <input
              type="text"
              placeholder="Rechercher…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-transparent border-b border-cream/20 focus:border-blood text-cream placeholder:text-cream-muted py-1.5 pr-7 outline-none transition-colors text-sm"
            />
            {search && (
              <button
                onClick={() => setSearch('')}
                aria-label="Effacer"
                className="absolute right-0 top-1/2 -translate-y-1/2 text-cream-muted hover:text-blood transition-colors"
              >
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            )}
          </div>

          {/* Dropdowns */}
          <div className="flex items-center gap-2 flex-wrap">
            <FilterDropdown
              label="Genre"
              value={activeGenre}
              options={genreOptions}
              onChange={setActiveGenre}
              accentColor="blood"
            />
            <FilterDropdown
              label="Note"
              value={minNote}
              options={NOTE_OPTIONS}
              onChange={setMinNote}
              accentColor="ocre"
            />
            <FilterDropdown
              label="Tri"
              value={sortBy}
              options={SORT_OPTIONS}
              onChange={setSortBy}
              accentColor="ocre"
            />
          </div>

          {/* Compteur + reset */}
          <div className="ml-auto flex items-center gap-3">
            <span className="font-mono text-[10px] text-cream-muted uppercase tracking-widest hidden sm:inline">
              {filtered.length}/{series.length}
            </span>
            {hasActiveFilters && (
              <button
                onClick={resetFilters}
                className="font-mono text-[10px] text-blood hover:text-blood-light uppercase tracking-widest border border-blood/30 hover:border-blood px-2.5 py-1.5 transition-colors"
              >
                ✕ Reset
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Grille */}
      <main className="max-w-7xl mx-auto px-8 pt-12 pb-16">
        {loading && (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-6 gap-y-12">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="animate-pulse">
                <div className="aspect-[2/3] bg-ink-800 mb-4" />
                <div className="h-3 bg-ink-800 w-1/2 mb-2" />
                <div className="h-5 bg-ink-800 w-3/4" />
              </div>
            ))}
          </div>
        )}

        {error && (
          <div className="text-center py-24">
            <div className="editorial-number mb-3">— ERREUR</div>
            <p className="text-cream-dim">{error}</p>
          </div>
        )}

        {!loading && !error && filtered.length === 0 && (
          <div className="text-center py-24">
            <div className="editorial-number mb-3">— AUCUN RÉSULTAT</div>
            <p className="font-display text-3xl mb-2">La salle est vide.</p>
            <p className="text-cream-dim mb-8">
              {hasActiveFilters
                ? 'Aucune œuvre ne correspond à vos filtres.'
                : 'Soyez le premier à ajouter une œuvre.'}
            </p>
            {hasActiveFilters && (
              <button onClick={resetFilters} className="btn-ghost">
                Réinitialiser les filtres
              </button>
            )}
          </div>
        )}

        {!loading && !error && filtered.length > 0 && (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-6 gap-y-12">
            {filtered.map((serie, i) => (
              <SerieCard key={serie._id} serie={serie} index={i} />
            ))}
          </div>
        )}
      </main>

      <Footer/>
    </div>
  );
};

export default Home;
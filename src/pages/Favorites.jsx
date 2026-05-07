import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import SerieCard from '../components/SerieCard';
import { useFavorites } from '../context/FavoritesContext';

const Favorites = () => {
  const { favorites, loading } = useFavorites();

  return (
    <div className="min-h-screen grain">
      <Navbar />

      <section className="border-b border-cream/10">
        <div className="max-w-7xl mx-auto px-8 py-20">
          <div className="editorial-number mb-6">
            — VOS FAVORIS / {String(favorites.length).padStart(3, '0')}
          </div>
          <h1 className="heading-display text-6xl md:text-8xl text-balance">
            Votre <span className="accent-serif text-ocre">collection</span><br />
            personnelle.
          </h1>
          <p className="mt-6 text-cream-dim max-w-xl">
            Les œuvres que vous avez choisi de retenir.
          </p>
        </div>
      </section>

      <main className="max-w-7xl mx-auto px-8 py-16">
        {loading && (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-6 gap-y-12">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="animate-pulse">
                <div className="aspect-[2/3] bg-ink-800 mb-4" />
                <div className="h-3 bg-ink-800 w-1/2 mb-2" />
                <div className="h-5 bg-ink-800 w-3/4" />
              </div>
            ))}
          </div>
        )}

        {!loading && favorites.length === 0 && (
          <div className="text-center py-24">
            <div className="editorial-number mb-3">— VIDE</div>
            <p className="font-display text-3xl mb-3">Aucun favori pour l'instant.</p>
            <p className="text-cream-dim mb-8">
              Parcourez le catalogue et ajoutez vos œuvres préférées.
            </p>
            <Link to="/" className="btn-primary">Explorer le catalogue</Link>
          </div>
        )}

        {!loading && favorites.length > 0 && (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-6 gap-y-12">
            {favorites.map((serie, i) => (
              <SerieCard key={serie._id} serie={serie} index={i} />
            ))}
          </div>
        )}
      </main>
    </div>
  );
};

export default Favorites;
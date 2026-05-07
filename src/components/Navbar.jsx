import { Link, NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import UserMenu from './UserMenu';

const Navbar = () => {
  const { isAuthenticated, loading } = useAuth();

  const navLinkClass = ({ isActive }) =>
    `text-sm tracking-wide transition-colors ${
      isActive ? 'text-cream' : 'text-cream-dim hover:text-cream'
    }`;

  return (
    <header className="border-b border-cream/10 sticky top-0 z-40 bg-ink-950/80 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8 py-3 sm:py-4 flex items-center justify-between gap-3">
        {/* Logo — un peu plus petit sur mobile */}
        <Link
          to="/"
          className="font-display font-bold text-base sm:text-xl tracking-tightest flex-shrink-0"
        >
          CINÉ<span className="text-blood">.</span>THÈQUE
        </Link>

        <nav className="flex items-center gap-3 sm:gap-6 md:gap-8">
          {/* Lien Catalogue caché sur très petit (le logo y mène déjà) */}
          <NavLink to="/" end className={`${navLinkClass} hidden sm:inline-block`}>
            Catalogue
          </NavLink>

          {/* Lien Ajouter caché sur mobile (présent dans le menu user) */}
          {isAuthenticated && (
            <NavLink to="/add" className={`${navLinkClass} hidden md:inline-block`}>
              Ajouter
            </NavLink>
          )}

          {loading ? (
            <div className="w-9 h-9 sm:w-10 sm:h-10 bg-ink-800 animate-pulse" />
          ) : isAuthenticated ? (
            <UserMenu />
          ) : (
            <div className="flex items-center gap-2 sm:gap-4">
              <Link
                to="/login"
                className="text-sm text-cream-dim hover:text-cream transition-colors"
              >
                Connexion
              </Link>
              <Link
                to="/register"
                className="bg-blood hover:bg-blood-dark text-cream font-medium px-3 sm:px-6 py-2 sm:py-3 transition-colors duration-300 tracking-wide uppercase text-xs sm:text-sm"
              >
                <span className="hidden sm:inline">S'inscrire</span>
                <span className="sm:hidden">Inscription</span>
              </Link>
            </div>
          )}
        </nav>
      </div>
    </header>
  );
};

export default Navbar;
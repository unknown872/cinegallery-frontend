const Footer = () => {
  return (
    <footer className="border-t border-cream/10 mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8 py-10 sm:py-12">
        {/* Bloc principal */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 mb-10 pb-10 border-b border-cream/10">
          {/* Logo + tagline */}
          <div className="md:col-span-6">
            <div className="font-display font-bold text-2xl tracking-tightest mb-3">
              CINÉ<span className="text-blood">.</span>THÈQUE
            </div>
            <p className="text-cream-dim text-sm max-w-md leading-relaxed">
              Une bibliothèque vivante de films et séries, archivée avec
              <span className="accent-serif text-ocre"> précision</span> par
              ses cinéphiles.
            </p>
          </div>

          {/* Navigation */}
          <div className="md:col-span-3">
            <div className="font-mono text-[10px] text-cream-muted uppercase tracking-widest mb-4">
              — Navigation
            </div>
            <ul className="space-y-2 text-sm">
              <li>
                <a href="/" className="text-cream-dim hover:text-blood transition-colors">
                  Catalogue
                </a>
              </li>
              <li>
                <a href="/favorites" className="text-cream-dim hover:text-blood transition-colors">
                  Favoris
                </a>
              </li>
              <li>
                <a href="/profile" className="text-cream-dim hover:text-blood transition-colors">
                  Profil
                </a>
              </li>
            </ul>
          </div>

          {/* Conception */}
          <div className="md:col-span-3">
            <div className="font-mono text-[10px] text-cream-muted uppercase tracking-widest mb-4">
              — Conception
            </div>
            <p className="text-sm text-cream-dim mb-3 leading-relaxed">
              Réalisé par
            </p>
            <a
              href="https://youssou-tra-portfolio.vercel.app/fr"
              target="_blank"
              rel="noopener noreferrer"
              className="group inline-flex items-center gap-2 text-cream hover:text-blood transition-colors"
            >
              <span className="font-display font-semibold border-b border-cream/20 group-hover:border-blood pb-0.5 transition-colors">
                Youssou Traoré
              </span>
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                className="w-3.5 h-3.5 transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M13.5 6H5.25A2.25 2.25 0 003 8.25v10.5A2.25 2.25 0 005.25 21h10.5A2.25 2.25 0 0018 18.75V10.5m-10.5 6L21 3m0 0h-5.25M21 3v5.25"
                />
              </svg>
            </a>
            <p className="font-mono text-[10px] text-cream-muted uppercase tracking-widest mt-2">
              Voir le portfolio →
            </p>
          </div>
        </div>

        {/* Bas du footer */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="font-mono text-[10px] sm:text-xs text-cream-muted tracking-widest uppercase">
            Ciné.thèque · Est. 2025
          </div>
          <div className="font-mono text-[10px] sm:text-xs text-cream-muted tracking-widest uppercase">
            © {new Date().getFullYear()} — Tous droits réservés
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
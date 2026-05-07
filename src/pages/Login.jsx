import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Login = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();

  const [formData, setFormData] = useState({ email: '', password: '' });
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  const from = location.state?.from?.pathname || '/';

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await login(formData);
      navigate(from, { replace: true });
    } catch (err) {
      setError(err.response?.data?.msg || 'Erreur de connexion');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen grain flex flex-col">
      {/* Header minimal */}
      <header className="border-b border-cream/10 px-8 py-6">
        <Link to="/" className="font-display font-bold text-xl tracking-tightest inline-block">
          CINÉ<span className="text-blood">.</span>THÈQUE
        </Link>
      </header>

      <div className="flex-1 grid grid-cols-1 lg:grid-cols-2">
        {/* Colonne gauche — Citation éditoriale */}
        <div className="hidden lg:flex flex-col justify-between p-12 border-r border-cream/10 relative overflow-hidden">
          <div className="editorial-number">— PAGE CONNEXION</div>
          
          <div>
            <div className="text-blood text-6xl font-serif mb-6 leading-none">"</div>
            <p className="font-serif italic text-3xl leading-tight text-cream mb-6 text-balance">
              Le cinéma, c'est l'écriture moderne dont l'encre est la lumière.
            </p>
            <div className="font-mono text-xs text-cream-muted tracking-widest uppercase">
              — Jean Cocteau
            </div>
          </div>

          <div className="font-mono text-xs text-cream-muted tracking-widest uppercase">
            Connexion sécurisée
          </div>
        </div>

        {/* Colonne droite — Formulaire */}
        <div className="flex items-center justify-center p-8 lg:p-12">
          <div className="w-full max-w-md">
            <div className="editorial-number mb-4">— SE CONNECTER</div>
            
            <h1 className="heading-display text-5xl md:text-6xl mb-3">
              Bon retour<span className="text-blood">.</span>
            </h1>
            <p className="text-cream-dim mb-12">
              Reprenez là où vous vous étiez arrêté.
            </p>

            <form onSubmit={handleSubmit} className="space-y-8">
              <div>
                <label className="block font-mono text-xs text-cream-muted tracking-widest uppercase mb-2">
                  Email
                </label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  className="input-field"
                  placeholder="vous@exemple.com"
                  autoComplete="email"
                />
              </div>

              <div>
                <label className="block font-mono text-xs text-cream-muted tracking-widest uppercase mb-2">
                  Mot de passe
                </label>
                <input
                  type="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  required
                  className="input-field"
                  placeholder="••••••••"
                  autoComplete="current-password"
                />
              </div>

              {error && (
                <div className="border-l-2 border-blood pl-4 py-2 text-sm text-cream-dim animate-fade-in">
                  <span className="font-mono text-xs text-blood uppercase tracking-widest mr-2">
                    Erreur
                  </span>
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="btn-primary w-full disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? 'Connexion en cours…' : 'Se connecter'}
              </button>
            </form>

            <div className="mt-12 pt-8 border-t border-cream/10">
              <p className="text-sm text-cream-dim">
                Pas encore de compte ?{' '}
                <Link
                  to="/register"
                  className="text-cream hover:text-blood transition-colors underline underline-offset-4 decoration-cream/30 hover:decoration-blood"
                >
                  Créer un compte
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
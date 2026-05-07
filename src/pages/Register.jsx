import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Register = () => {
  const navigate = useNavigate();
  const { register } = useAuth();

  const [formData, setFormData] = useState({
    prenom: '',
    nom: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    if (formData.password !== formData.confirmPassword) {
      setError('Les mots de passe ne correspondent pas');
      return;
    }

    if (formData.password.length < 6) {
      setError('Le mot de passe doit contenir au moins 6 caractères');
      return;
    }

    setLoading(true);
    try {
      const { confirmPassword, ...payload } = formData;
      await register(payload);
      navigate('/', { replace: true });
    } catch (err) {
      setError(err.response?.data?.msg || "Erreur lors de l'inscription");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen grain flex flex-col">
      <header className="border-b border-cream/10 px-8 py-6">
        <Link to="/" className="font-display font-bold text-xl tracking-tightest inline-block">
          CINÉ<span className="text-blood">.</span>THÈQUE
        </Link>
      </header>

      <div className="flex-1 grid grid-cols-1 lg:grid-cols-2">
        {/* Colonne gauche — Citation */}
        <div className="hidden lg:flex flex-col justify-between p-12 border-r border-cream/10 relative overflow-hidden">
          <div className="editorial-number">— NOUVEAU MEMBRE</div>

          <div>
            <div className="text-blood text-6xl font-serif mb-6 leading-none">"</div>
            <p className="font-serif italic text-3xl leading-tight text-cream mb-6 text-balance">
              Un film n'est pas fait, il se refait. Trois fois : à l'écriture, au tournage, au montage.
            </p>
            <div className="font-mono text-xs text-cream-muted tracking-widest uppercase">
              — Robert Bresson
            </div>
          </div>

          <div className="font-mono text-xs text-cream-muted tracking-widest uppercase">
            Vos données restent privées
          </div>
        </div>

        {/* Colonne droite — Formulaire */}
        <div className="flex items-center justify-center p-8 lg:p-12">
          <div className="w-full max-w-md">
            <div className="editorial-number mb-4">— S'INSCRIRE</div>

            <h1 className="heading-display text-5xl md:text-6xl mb-3">
              Rejoignez<br />
              la <span className="accent-serif text-ocre">cinémathèque</span>.
            </h1>
            <p className="text-cream-dim mb-10">
              Construisez votre collection personnelle.
            </p>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block font-mono text-xs text-cream-muted tracking-widest uppercase mb-2">
                    Prénom
                  </label>
                  <input
                    type="text"
                    name="prenom"
                    value={formData.prenom}
                    onChange={handleChange}
                    required
                    className="input-field"
                    placeholder="John"
                  />
                </div>
                <div>
                  <label className="block font-mono text-xs text-cream-muted tracking-widest uppercase mb-2">
                    Nom
                  </label>
                  <input
                    type="text"
                    name="nom"
                    value={formData.nom}
                    onChange={handleChange}
                    required
                    className="input-field"
                    placeholder="DOE"
                  />
                </div>
              </div>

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
                  minLength={6}
                  className="input-field"
                  placeholder="6 caractères minimum"
                  autoComplete="new-password"
                />
              </div>

              <div>
                <label className="block font-mono text-xs text-cream-muted tracking-widest uppercase mb-2">
                  Confirmer
                </label>
                <input
                  type="password"
                  name="confirmPassword"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  required
                  className="input-field"
                  placeholder="Répétez le mot de passe"
                  autoComplete="new-password"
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
                {loading ? 'Création en cours…' : 'Créer mon compte'}
              </button>
            </form>

            <div className="mt-10 pt-8 border-t border-cream/10">
              <p className="text-sm text-cream-dim">
                Déjà membre ?{' '}
                <Link
                  to="/login"
                  className="text-cream hover:text-blood transition-colors underline underline-offset-4 decoration-cream/30 hover:decoration-blood"
                >
                  Se connecter
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Register;
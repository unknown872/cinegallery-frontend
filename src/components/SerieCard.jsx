import { useState } from "react";
import { getImageUrl } from "../api/client";
import { useAuth } from "../context/AuthContext";
import { useFavorites } from "../context/FavoritesContext";
import { formatGenre } from "../utils/format";
import { Link, useNavigate } from "react-router-dom";

const SerieCard = ({ serie, index = 0 }) => {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const { isFavorite, toggleFavorite } = useFavorites();
  const [imgLoaded, setImgLoaded] = useState(false);
  const [busy, setBusy] = useState(false);

  const fav = isFavorite(serie._id);
  const imageUrl = getImageUrl(serie.image);
  const number = String(index + 1).padStart(3, "0");

  // Tolérance sur le nom du champ : `genres` (pluriel) ou `genre` (singulier, tableau ou string)
  const serieGenres = Array.isArray(serie.genres)
    ? serie.genres
    : Array.isArray(serie.genre)
      ? serie.genre
      : typeof serie.genre === "string" && serie.genre
        ? [serie.genre]
        : [];

  const handleToggleFavorite = async (e) => {
    e.stopPropagation();
    if (!isAuthenticated) {
      navigate("/login");
      return;
    }
    if (busy) return;
    setBusy(true);
    try {
      await toggleFavorite(serie);
    } catch (err) {
      console.error(err);
    } finally {
      setBusy(false);
    }
  };

  return (
    <article
      className="group relative animate-slide-up"
      style={{
        animationDelay: `${Math.min(index * 60, 600)}ms`,
        animationFillMode: "backwards",
      }}
    >
      {/* Image avec ratio cinéma */}
      <div className="relative aspect-[2/3] overflow-hidden bg-ink-800 mb-4">
        {imageUrl ? (
          <>
            {!imgLoaded && (
              <div className="absolute inset-0 bg-ink-800 animate-pulse" />
            )}
            <img
              src={imageUrl}
              alt={serie.titre}
              onLoad={() => setImgLoaded(true)}
              className={`w-full h-full object-cover transition-all duration-700 ${
                imgLoaded ? "opacity-100" : "opacity-0"
              } group-hover:scale-105`}
            />
          </>
        ) : (
          <div className="w-full h-full flex items-center justify-center text-cream-muted font-mono text-xs uppercase tracking-widest">
            Sans visuel
          </div>
        )}

        {/* Overlay au hover */}
        <div className="absolute inset-0 bg-gradient-to-t from-ink-950 via-ink-950/40 to-transparent opacity-60 group-hover:opacity-90 transition-opacity duration-500" />

        {/* Numéro éditorial */}
        <div className="absolute top-4 left-4 font-mono text-xs text-cream tracking-widest opacity-80">
          N°{number}
        </div>

        {/* Note */}
        {serie.note != null && serie.note !== "" && (
          <div className="absolute top-4 right-4 bg-ink-950/80 backdrop-blur-sm border border-cream/20 px-2.5 py-1">
            <span className="font-mono text-xs text-ocre">
              ★ {Number(serie.note).toFixed(1)}/5
            </span>
          </div>
        )}

        {/* Bouton favori */}
        <button
          onClick={handleToggleFavorite}
          disabled={busy}
          aria-label={fav ? "Retirer des favoris" : "Ajouter aux favoris"}
          className={`absolute bottom-4 right-4 w-10 h-10 flex items-center justify-center border transition-all duration-300 ${
            fav
              ? "bg-blood border-blood text-cream"
              : "bg-ink-950/60 backdrop-blur-sm border-cream/30 text-cream hover:border-blood hover:text-blood"
          } ${busy ? "opacity-50" : ""}`}
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill={fav ? "currentColor" : "none"}
            stroke="currentColor"
            strokeWidth="1.8"
            className="w-5 h-5"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M12 21s-7-4.5-9.5-9C.5 8 3 4 7 4c2 0 3.5 1 5 3 1.5-2 3-3 5-3 4 0 6.5 4 4.5 8C19 16.5 12 21 12 21z"
            />
          </svg>
        </button>
      </div>

      {/* Métadonnées */}
      <div className="space-y-2">
        {/* Genres + saisons */}
        <div className="flex items-center flex-wrap gap-x-2 gap-y-1 font-mono text-xs text-cream-muted uppercase tracking-widest">
          {serieGenres.map((g, idx) => (
            <span
              key={`${g}-${idx}`}
              className="inline-flex items-center gap-2"
            >
              {idx > 0 && <span className="text-cream/20">·</span>}
              <span>{formatGenre(g)}</span>
            </span>
          ))}
          {serie.saisons && (
            <span className="inline-flex items-center gap-2">
              {serieGenres.length > 0 && (
                <span className="text-cream/20">·</span>
              )}
              <span>
                {serie.saisons}{" "}
                {Number(serie.saisons) > 1 ? "saisons" : "saison"}
              </span>
            </span>
          )}
        </div>

        {/* Titre */}
        <h3 className="font-display text-lg sm:text-2xl font-semibold tracking-tight leading-tight text-balance group-hover:text-blood transition-colors">
          <Link
            to={`/series/${serie._id}`}
            className="hover:text-blood transition-colors"
          >
            {serie.titre}
          </Link>
        </h3>

        {/* Description (peut être absente) */}
        {serie.description && (
          <p className="text-sm text-cream-dim leading-relaxed line-clamp-2">
            {serie.description}
          </p>
        )}

        {/* Auteur */}
        {serie.user?.prenom && (
          <div className="pt-2 font-mono text-[10px] text-cream-muted uppercase tracking-widest">
            <span className="text-blood mr-2">—</span>
            Ajouté par {serie.user.prenom}
          </div>
        )}
      </div>
    </article>
  );
};

export default SerieCard;

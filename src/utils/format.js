// Capitalise un genre pour l'affichage : "comedie" → "Comédie"
const ACCENT_MAP = {
  comedie: 'Comédie',
  fantastique: 'Fantastique',
  horreur: 'Horreur',
};

export const formatGenre = (genre) => {
  if (!genre) return '';
  const lower = genre.toLowerCase();
  if (ACCENT_MAP[lower]) return ACCENT_MAP[lower];
  return lower.charAt(0).toUpperCase() + lower.slice(1);
};
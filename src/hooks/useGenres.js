import { useEffect, useState } from 'react';
import { genresApi } from '../api/genres';

// Cache simple au niveau du module pour éviter de re-fetcher les genres
// à chaque montage de composant (ils ne changent jamais)
let cache = null;
let promise = null;

export const useGenres = () => {
  const [genres, setGenres] = useState(cache || []);
  const [loading, setLoading] = useState(!cache);

  useEffect(() => {
    if (cache) return;

    if (!promise) {
      promise = genresApi.getAll();
    }

    let cancelled = false;
    promise
      .then((data) => {
        cache = data;
        if (!cancelled) {
          setGenres(data);
          setLoading(false);
        }
      })
      .catch(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  return { genres, loading };
};
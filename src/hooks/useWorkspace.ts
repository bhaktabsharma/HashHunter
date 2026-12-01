import { useCallback, useEffect, useState } from 'react';
import { getFavorites, getRecents, recordVisit, toggleFavorite } from '../storage/workspace';

export function useWorkspace() {
  const [favorites, setFavorites] = useState<string[]>([]);
  const [recents, setRecents] = useState<string[]>([]);

  useEffect(() => {
    setFavorites(getFavorites());
    setRecents(getRecents());
  }, []);

  const toggle = useCallback((toolId: string) => {
    setFavorites(toggleFavorite(toolId));
  }, []);

  const visit = useCallback((toolId: string) => {
    setRecents(recordVisit(toolId));
  }, []);

  const refresh = useCallback(() => {
    setFavorites(getFavorites());
    setRecents(getRecents());
  }, []);

  return { favorites, recents, toggleFavorite: toggle, recordVisit: visit, refresh };
}

import React, { Suspense, lazy, useEffect, useState } from 'react';

const SearchDialog = lazy(() => import('./SearchDialog'));

/** Atajo global ⌘K / Ctrl+K. El índice se carga solo al abrir el buscador. */
const GlobalSearch: React.FC = () => {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const openSearch = () => setOpen(true);
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setOpen(true);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('af:open-search', openSearch);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('af:open-search', openSearch);
    };
  }, []);

  if (!open) return null;
  return (
    <Suspense fallback={null}>
      <SearchDialog onClose={() => setOpen(false)} />
    </Suspense>
  );
};

export default GlobalSearch;

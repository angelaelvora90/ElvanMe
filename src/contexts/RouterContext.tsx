import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';
import { ServiceCategoryId } from '../data/catalog';

export type AppRoute =
  | { name: 'home' }
  | { name: 'collections' }
  | { name: 'collection'; category: ServiceCategoryId }
  | { name: 'packs' }
  | { name: 'atelier'; itemId: string }
  | { name: 'suivi'; code?: string }
  | { name: 'espace-client'; tab?: 'orders' | 'favorites' | 'chat' | 'notifications' | 'workspace' }
  | { name: 'paiement' };

const VALID_CATEGORIES: ServiceCategoryId[] = [
  'logo',
  'banniere',
  'flyers',
  'cv_gratuit',
  'carte_voeux',
  'carte_invitation',
];

function parsePathToRoute(pathname: string, search: string): AppRoute {
  const clean = pathname.replace(/\/+$/, '') || '/';
  const params = new URLSearchParams(search);

  if (clean === '/' || clean === '/accueil') {
    return { name: 'home' };
  }
  if (clean === '/collections' || clean === '/catalogue' || clean === '/catalogues') {
    return { name: 'collections' };
  }
  if (clean === '/packs' || clean === '/realisations') {
    return { name: 'packs' };
  }
  if (clean.startsWith('/collection/')) {
    const cat = clean.replace('/collection/', '') as ServiceCategoryId;
    if (VALID_CATEGORIES.includes(cat)) {
      return { name: 'collection', category: cat };
    }
    return { name: 'collection', category: 'logo' };
  }
  if (clean.startsWith('/atelier/')) {
    const itemId = decodeURIComponent(clean.replace('/atelier/', ''));
    return { name: 'atelier', itemId };
  }
  if (clean === '/suivi') {
    const code = params.get('code') || undefined;
    return { name: 'suivi', code };
  }
  if (clean === '/espace-client') {
    const tab = params.get('tab') as any;
    return { name: 'espace-client', tab };
  }
  if (clean === '/paiement') {
    return { name: 'paiement' };
  }
  return { name: 'home' };
}

export function routeToHref(route: AppRoute): string {
  switch (route.name) {
    case 'home':
      return '/';
    case 'collections':
      return '/collections';
    case 'collection':
      return `/collection/${route.category}`;
    case 'packs':
      return '/packs';
    case 'atelier':
      return `/atelier/${encodeURIComponent(route.itemId)}`;
    case 'suivi':
      return route.code
        ? `/suivi?code=${encodeURIComponent(route.code)}`
        : '/suivi';
    case 'espace-client':
      return route.tab ? `/espace-client?tab=${route.tab}` : '/espace-client';
    case 'paiement':
      return '/paiement';
  }
}

interface RouterContextValue {
  route: AppRoute;
  navigate: (route: AppRoute) => void;
}

const RouterContext = createContext<RouterContextValue | null>(null);

export const RouterProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [route, setRoute] = useState<AppRoute>(() =>
    parsePathToRoute(window.location.pathname, window.location.search)
  );

  useEffect(() => {
    const onPopState = () => {
      setRoute(parsePathToRoute(window.location.pathname, window.location.search));
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = useCallback((nextRoute: AppRoute) => {
    const href = routeToHref(nextRoute);
    if (window.location.pathname + window.location.search !== href) {
      window.history.pushState({}, '', href);
    }
    setRoute(nextRoute);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  return (
    <RouterContext.Provider value={{ route, navigate }}>
      {children}
    </RouterContext.Provider>
  );
};

export function useRouter() {
  const ctx = useContext(RouterContext);
  if (!ctx) {
    throw new Error('useRouter must be used inside RouterProvider');
  }
  return ctx;
}

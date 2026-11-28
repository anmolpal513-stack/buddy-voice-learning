import { useCallback, useEffect, useState } from 'react';
import type { AppRoute } from '../types/app';

const STATIC_ROUTES = new Set<AppRoute>([
  '/',
  '/play',
  '/progress',
  '/parent',
  '/settings',
  '/upload-notes',
  '/enter-topic',
]);

function normalizePath(pathname: string): AppRoute {
  const cleaned = pathname.length > 1 && pathname.endsWith('/')
    ? pathname.slice(0, -1)
    : pathname;
  if (import.meta.env.DEV && cleaned === '/dev/spoken-evaluator') {
    return '/dev/spoken-evaluator';
  }
  if (import.meta.env.DEV && cleaned === '/dev/buddy-tests') {
    return '/dev/buddy-tests';
  }
  if (STATIC_ROUTES.has(cleaned as AppRoute)) {
    return cleaned as AppRoute;
  }
  if (/^\/chapter\/[a-z0-9-]+$/i.test(cleaned)) {
    return cleaned as AppRoute;
  }
  return '/';
}

export function isAutostartRequested(): boolean {
  if (typeof window === 'undefined') return false;
  const params = new URLSearchParams(window.location.search);
  return params.get('autostart') === '1';
}

export function useRouter() {
  const [route, setRoute] = useState<AppRoute>(() => {
    if (typeof window === 'undefined') return '/';
    return normalizePath(window.location.pathname);
  });

  useEffect(() => {
    const onPopState = () => {
      setRoute(normalizePath(window.location.pathname));
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = useCallback((nextRoute: AppRoute) => {
    setRoute(nextRoute);
    if (typeof window !== 'undefined' && window.location.pathname !== nextRoute) {
      window.history.pushState({}, '', nextRoute);
    }
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  return { route, navigate };
}

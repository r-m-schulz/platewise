import { useCallback, useEffect, useState } from 'react'

/**
 * Minimal hash router: keeps the browser back button working without a dependency.
 * Uses plain hashes (#recipes, #recipe-<id>) so links also work inside embedded
 * viewers that only pass simple fragments. Older #/path links are still accepted.
 */
export type Route =
  | { name: 'plan' }
  | { name: 'store' }
  | { name: 'recipes' }
  | { name: 'recipe'; id: string }
  | { name: 'list' }
  | { name: 'data' }
  | { name: 'settings' }

export function parseHash(hash: string): Route {
  const raw = hash.replace(/^#\/?/, '')
  if (raw.startsWith('recipe-')) return { name: 'recipe', id: decodeURIComponent(raw.slice('recipe-'.length)) }
  const parts = raw.split('/').filter(Boolean)
  switch (parts[0]) {
    case 'store':
      return { name: 'store' }
    case 'recipes':
      return { name: 'recipes' }
    case 'recipe':
      return parts[1] ? { name: 'recipe', id: decodeURIComponent(parts[1]) } : { name: 'recipes' }
    case 'list':
      return { name: 'list' }
    case 'data':
      return { name: 'data' }
    case 'settings':
      return { name: 'settings' }
    default:
      return { name: 'plan' }
  }
}

export function routeToHash(r: Route): string {
  return r.name === 'recipe' ? `#recipe-${encodeURIComponent(r.id)}` : `#${r.name}`
}

export function useHashRoute() {
  const [route, setRoute] = useState<Route>(() => parseHash(window.location.hash))
  useEffect(() => {
    const onChange = () => {
      setRoute(parseHash(window.location.hash))
      window.scrollTo({ top: 0 })
    }
    window.addEventListener('hashchange', onChange)
    return () => window.removeEventListener('hashchange', onChange)
  }, [])
  const navigate = useCallback((r: Route) => {
    window.location.hash = routeToHash(r)
  }, [])
  return { route, navigate }
}

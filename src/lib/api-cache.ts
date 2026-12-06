import {
  FALLBACK_ARTICLES,
  type DevToArticle,
  type GitHubGist,
  type GitHubRepo,
} from './data'

export const CACHE_TTL_MS = 20 * 60 * 1000 // 20 minutes

export const GITHUB_REPOS_URL =
  'https://api.github.com/users/rodrigocnascimento/repos?per_page=100&sort=pushed'
export const GITHUB_GISTS_URL =
  'https://api.github.com/users/rodrigocnascimento/gists?per_page=100'
export const DEVTO_ARTICLES_URL =
  'https://dev.to/api/articles?username=rodrigocnascimento&per_page=30'

const CACHE_KEYS = {
  repos: 'rodrigo.cache.github.repos.v1',
  gists: 'rodrigo.cache.github.gists.v1',
  articles: 'rodrigo.cache.devto.articles.v1',
} as const

interface CacheEnvelope<T> {
  data: T
  timestamp: number
}

export interface CachedFetchResult<T> {
  data: T
  source: 'live' | 'cache' | 'fallback'
  updatedAt: number
  error?: string
}

function readCache<T>(key: string, ignoreTtl = false): CacheEnvelope<T> | null {
  if (typeof window === 'undefined') return null
  try {
    const raw = window.localStorage.getItem(key)
    if (!raw) return null
    const parsed = JSON.parse(raw) as CacheEnvelope<T>
    if (!parsed || typeof parsed.timestamp !== 'number' || !('data' in parsed)) {
      return null
    }
    const age = Date.now() - parsed.timestamp
    if (!ignoreTtl && age > CACHE_TTL_MS) {
      return null
    }
    return parsed
  } catch {
    return null
  }
}

function writeCache<T>(key: string, data: T): number {
  const timestamp = Date.now()
  if (typeof window !== 'undefined') {
    try {
      const payload: CacheEnvelope<T> = { data, timestamp }
      window.localStorage.setItem(key, JSON.stringify(payload))
    } catch {
      // Ignore quota / private mode failures
    }
  }
  return timestamp
}

export function getCachedReposSync(): GitHubRepo[] | null {
  return readCache<GitHubRepo[]>(CACHE_KEYS.repos, true)?.data ?? null
}

export function getCachedGistsSync(): GitHubGist[] | null {
  return readCache<GitHubGist[]>(CACHE_KEYS.gists, true)?.data ?? null
}

export function getCachedArticlesSync(): DevToArticle[] | null {
  return readCache<DevToArticle[]>(CACHE_KEYS.articles, true)?.data ?? null
}

export async function fetchGitHubRepos(
  forceRefresh = false,
): Promise<CachedFetchResult<GitHubRepo[]>> {
  if (!forceRefresh) {
    const cached = readCache<GitHubRepo[]>(CACHE_KEYS.repos)
    if (cached) {
      return { data: cached.data, source: 'cache', updatedAt: cached.timestamp }
    }
  }

  try {
    const response = await fetch(GITHUB_REPOS_URL, {
      headers: { Accept: 'application/vnd.github+json' },
    })
    if (!response.ok) {
      throw new Error(`GitHub API HTTP ${response.status}`)
    }
    const raw = (await response.json()) as GitHubRepo[]
    const sorted = [...raw]
      .filter((r) => !r.archived)
      .sort((a, b) => {
        if (b.stargazers_count !== a.stargazers_count) {
          return b.stargazers_count - a.stargazers_count
        }
        return new Date(b.pushed_at).getTime() - new Date(a.pushed_at).getTime()
      })
    const updatedAt = writeCache(CACHE_KEYS.repos, sorted)
    return { data: sorted, source: 'live', updatedAt }
  } catch (err) {
    const stale = readCache<GitHubRepo[]>(CACHE_KEYS.repos, true)
    const message = err instanceof Error ? err.message : 'Network error'
    if (stale) {
      return {
        data: stale.data,
        source: 'cache',
        updatedAt: stale.timestamp,
        error: `${message} (usando cache local)`,
      }
    }
    return {
      data: [],
      source: 'fallback',
      updatedAt: Date.now(),
      error: message,
    }
  }
}

export async function fetchGitHubGists(
  forceRefresh = false,
): Promise<CachedFetchResult<GitHubGist[]>> {
  if (!forceRefresh) {
    const cached = readCache<GitHubGist[]>(CACHE_KEYS.gists)
    if (cached) {
      return { data: cached.data, source: 'cache', updatedAt: cached.timestamp }
    }
  }

  try {
    const response = await fetch(GITHUB_GISTS_URL, {
      headers: { Accept: 'application/vnd.github+json' },
    })
    if (!response.ok) {
      throw new Error(`GitHub Gists HTTP ${response.status}`)
    }
    const raw = (await response.json()) as GitHubGist[]
    const updatedAt = writeCache(CACHE_KEYS.gists, raw)
    return { data: raw, source: 'live', updatedAt }
  } catch (err) {
    const stale = readCache<GitHubGist[]>(CACHE_KEYS.gists, true)
    const message = err instanceof Error ? err.message : 'Network error'
    if (stale) {
      return {
        data: stale.data,
        source: 'cache',
        updatedAt: stale.timestamp,
        error: `${message} (usando cache local)`,
      }
    }
    return {
      data: [],
      source: 'fallback',
      updatedAt: Date.now(),
      error: message,
    }
  }
}

export async function fetchDevToArticles(
  forceRefresh = false,
): Promise<CachedFetchResult<DevToArticle[]>> {
  if (!forceRefresh) {
    const cached = readCache<DevToArticle[]>(CACHE_KEYS.articles)
    if (cached && cached.data.length > 0) {
      return { data: cached.data, source: 'cache', updatedAt: cached.timestamp }
    }
  }

  try {
    const response = await fetch(DEVTO_ARTICLES_URL, {
      headers: { Accept: 'application/json' },
    })
    if (!response.ok) {
      throw new Error(`DEV.to API HTTP ${response.status}`)
    }
    const raw = (await response.json()) as DevToArticle[]
    if (!Array.isArray(raw) || raw.length === 0) {
      return {
        data: FALLBACK_ARTICLES,
        source: 'fallback',
        updatedAt: Date.now(),
        error: 'Nenhum artigo público retornado — exibindo índice estático',
      }
    }
    const updatedAt = writeCache(CACHE_KEYS.articles, raw)
    return { data: raw, source: 'live', updatedAt }
  } catch (err) {
    const stale = readCache<DevToArticle[]>(CACHE_KEYS.articles, true)
    const message = err instanceof Error ? err.message : 'Offline'
    if (stale && stale.data.length > 0) {
      return {
        data: stale.data,
        source: 'cache',
        updatedAt: stale.timestamp,
        error: `${message} (exibindo cache local)`,
      }
    }
    return {
      data: FALLBACK_ARTICLES,
      source: 'fallback',
      updatedAt: Date.now(),
      error: `${message} — modo fallback estático ativo`,
    }
  }
}

export function formatCacheAge(timestamp: number): string {
  const diffSec = Math.max(0, Math.floor((Date.now() - timestamp) / 1000))
  if (diffSec < 15) return 'agora'
  if (diffSec < 60) return `há ${diffSec}s`
  const diffMin = Math.floor(diffSec / 60)
  if (diffMin < 60) return `há ${diffMin}m`
  const diffHr = Math.floor(diffMin / 60)
  return `há ${diffHr}h`
}

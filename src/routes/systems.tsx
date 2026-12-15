import { useCallback, useEffect, useMemo, useState } from 'react'
import { createFileRoute } from '@tanstack/react-router'
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Code2,
  Copy,
  ExternalLink,
  FileCode2,
  GitBranch,
  GitFork,
  RefreshCw,
  Search,
  Star,
  Terminal,
} from 'lucide-react'
import { useUi } from '~/context/ui-context'
import {
  fetchGitHubGists,
  fetchGitHubRepos,
  formatCacheAge,
  type CachedFetchResult,
} from '~/lib/api-cache'
import { CURATED_PROJECTS, PROFILE, type GitHubGist, type GitHubRepo } from '~/lib/data'

export const Route = createFileRoute('/systems')({
  head: () => ({
    meta: [{ title: 'rodrigo.is-a.dev // [1:systems]' }],
  }),
  component: SystemsPage,
})

const PAGE_SIZE = 10

const LANGUAGE_DOT: Record<string, string> = {
  TypeScript: '#89b4fa',
  'Rust / TypeScript': '#fab387',
  JavaScript: '#f9e2af',
  Go: '#94e2d5',
  Python: '#a6e3a1',
  Shell: '#fab387',
  'Node.js': '#a6e3a1',
  Rust: '#fab387',
}

function SystemsPage() {
  const { playSfx } = useUi()

  const [copiedSlug, setCopiedSlug] = useState<string | null>(null)
  const [reposState, setReposState] = useState<CachedFetchResult<GitHubRepo[]> | null>(null)
  const [gistsState, setGistsState] = useState<CachedFetchResult<GitHubGist[]> | null>(null)
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [sortBy, setSortBy] = useState<'stars' | 'pushed'>('stars')
  const [hideForks, setHideForks] = useState(true)
  const [reposPage, setReposPage] = useState(1)
  const [gistsPage, setGistsPage] = useState(1)

  const loadGitHubData = useCallback(async (force = false) => {
    setLoading(true)
    const [reposRes, gistsRes] = await Promise.all([
      fetchGitHubRepos(force),
      fetchGitHubGists(force),
    ])
    setReposState(reposRes)
    setGistsState(gistsRes)
    setLoading(false)
  }, [])

  useEffect(() => {
    void loadGitHubData(false)
  }, [loadGitHubData])

  // Reset pagination whenever filters change
  useEffect(() => {
    setReposPage(1)
  }, [search, sortBy, hideForks])

  const handleCopyInstall = async (slug: string, command: string) => {
    try {
      await navigator.clipboard.writeText(command)
      playSfx('success')
      setCopiedSlug(slug)
      window.setTimeout(() => {
        setCopiedSlug((prev) => (prev === slug ? null : prev))
      }, 1800)
    } catch {
      playSfx('error')
    }
  }

  // Index live GitHub repos by lowercase name so curated GitHub cards show live stars
  const liveRepoByName = useMemo(() => {
    const map = new Map<string, GitHubRepo>()
    for (const repo of reposState?.data ?? []) {
      map.set(repo.name.toLowerCase(), repo)
    }
    return map
  }, [reposState])

  const filteredRepos = useMemo(() => {
    const list = (reposState?.data ?? []).filter((repo) => {
      if (hideForks && repo.fork) return false
      if (!search.trim()) return true
      const q = search.trim().toLowerCase()
      return (
        repo.name.toLowerCase().includes(q) ||
        (repo.description ?? '').toLowerCase().includes(q) ||
        (repo.language ?? '').toLowerCase().includes(q)
      )
    })

    return [...list].sort((a, b) => {
      if (sortBy === 'stars') {
        if (b.stargazers_count !== a.stargazers_count) {
          return b.stargazers_count - a.stargazers_count
        }
      }
      return new Date(b.pushed_at).getTime() - new Date(a.pushed_at).getTime()
    })
  }, [reposState, hideForks, search, sortBy])

  const totalReposPages = Math.max(1, Math.ceil(filteredRepos.length / PAGE_SIZE))
  const safeReposPage = Math.min(reposPage, totalReposPages)
  const paginatedRepos = useMemo(() => {
    const start = (safeReposPage - 1) * PAGE_SIZE
    return filteredRepos.slice(start, start + PAGE_SIZE)
  }, [filteredRepos, safeReposPage])

  const allGists = gistsState?.data ?? []
  const totalGistsPages = Math.max(1, Math.ceil(allGists.length / PAGE_SIZE))
  const safeGistsPage = Math.min(gistsPage, totalGistsPages)
  const paginatedGists = useMemo(() => {
    const start = (safeGistsPage - 1) * PAGE_SIZE
    return allGists.slice(start, start + PAGE_SIZE)
  }, [allGists, safeGistsPage])

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <header className="tmux-pane flex flex-col justify-between gap-4 p-4 sm:flex-row sm:items-center sm:p-5">
        <div>
          <div className="font-mono text-[11px] tracking-widest text-amber uppercase">
            [1:systems] // ENGENHARIA &amp; OPEN SOURCE
          </div>
          <h1 className="mt-1 font-mono text-xl font-bold text-text sm:text-2xl">
            Projetos Curados, Repositórios &amp; Gists
          </h1>
          <p className="mt-1 max-w-2xl font-sans text-xs text-subtext0 sm:text-sm">
            Ferramentas de análise estática (AST), CLIs, extensões e automação de infraestrutura
            sincronizados ao vivo via API pública do GitHub com cache local de 20 minutos, além do
            Forgejo self-hosted em{' '}
            <a
              href={PROFILE.links.forgejo}
              target="_blank"
              rel="noreferrer noopener"
              onClick={() => playSfx('click')}
              className="font-mono text-phosphor underline decoration-phosphor/40 underline-offset-2 hover:text-amber"
            >
              git.homelaberson.space/neosoro
            </a>
            .
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 font-mono text-[11px]">
          {reposState && (
            <span className="border border-surface0 bg-crust px-2.5 py-1.5 text-subtext0">
              SOURCE:{' '}
              <span
                className={
                  reposState.source === 'live'
                    ? 'text-phosphor'
                    : reposState.source === 'cache'
                      ? 'text-cyan'
                      : 'text-amber'
                }
              >
                {reposState.source.toUpperCase()}
              </span>{' '}
              ({formatCacheAge(reposState.updatedAt)})
            </span>
          )}
          <a
            href={PROFILE.links.forgejo}
            target="_blank"
            rel="noreferrer noopener"
            onClick={() => playSfx('click')}
            className="flex items-center gap-1.5 border border-phosphor/50 bg-phosphor/10 px-3 py-1.5 text-phosphor transition hover:bg-phosphor hover:text-crust"
          >
            <GitBranch className="h-3.5 w-3.5" />
            <span>FORGEJO</span>
          </a>
          <button
            type="button"
            disabled={loading}
            onClick={() => {
              playSfx('command')
              void loadGitHubData(true)
            }}
            className="flex cursor-pointer items-center gap-1.5 border border-amber/60 bg-amber/10 px-3 py-1.5 text-amber transition hover:bg-amber hover:text-crust disabled:opacity-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>REFRESH API</span>
          </button>
        </div>
      </header>

      {/* Curated Projects Tmux Grid */}
      <section aria-label="Projetos curados">
        <div className="mb-3 flex items-center justify-between font-mono text-xs">
          <span className="flex items-center gap-2 text-phosphor">
            <Terminal className="h-3.5 w-3.5" />
            CURATED_SYSTEMS ({CURATED_PROJECTS.length})
          </span>
          <span className="text-overlay1">click command to copy</span>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {CURATED_PROJECTS.map((project) => {
            const isForgejo = project.repoUrl.includes('git.homelaberson.space')
            const live = isForgejo ? undefined : liveRepoByName.get(project.slug.toLowerCase())
            const isCopied = copiedSlug === project.slug
            const displayLang = live?.language ?? project.language
            const dotColor = LANGUAGE_DOT[displayLang] ?? '#89b4fa'

            return (
              <article
                key={project.slug}
                className="tmux-pane tmux-pane-hover flex flex-col justify-between p-4"
              >
                <div>
                  <div className="flex items-start justify-between gap-3 border-b border-surface0 pb-3">
                    <div className="flex min-w-0 items-start gap-3 text-left">
                      {project.icon && (
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center border border-surface0 bg-crust p-1.5">
                          <img
                            src={project.icon}
                            alt={`Ícone ${project.name}`}
                            loading="lazy"
                            className="h-full w-full object-contain"
                          />
                        </div>
                      )}
                      <div className="min-w-0">
                        <h2 className="font-mono text-base font-bold tracking-tight text-text">
                          {project.name}
                        </h2>
                        <div className="mt-1.5 flex flex-wrap items-center gap-1.5 font-mono">
                          <span className="border border-surface0 bg-crust px-2 py-0.5 text-[10px] text-amber">
                            {project.category}
                          </span>
                          {isForgejo && (
                            <span className="border border-phosphor/40 bg-phosphor/10 px-2 py-0.5 text-[10px] text-phosphor">
                              Forgejo
                            </span>
                          )}
                        </div>
                        <p className="mt-2 font-mono text-[11px] leading-snug text-cyan">
                          {project.tagline}
                        </p>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-2 font-mono text-[11px]">
                      {live && (
                        <span
                          title="Estrelas no GitHub (ao vivo)"
                          className="flex items-center gap-1 border border-surface0 bg-crust px-2 py-0.5 text-amber"
                        >
                          <Star className="h-3 w-3 fill-amber text-amber" />
                          {live.stargazers_count}
                        </span>
                      )}
                      <a
                        href={project.repoUrl}
                        target="_blank"
                        rel="noreferrer noopener"
                        aria-label={`Abrir repositório de ${project.name}`}
                        onClick={() => playSfx('click')}
                        className="border border-surface0 bg-crust p-1.5 text-subtext0 transition hover:border-cyan hover:text-cyan"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    </div>
                  </div>

                  <p className="mt-3 font-sans text-xs leading-relaxed text-subtext1 sm:text-sm">
                    {project.description}
                  </p>

                  <div className="mt-3 flex flex-wrap items-center gap-1.5 font-mono text-[10px]">
                    <span className="inline-flex items-center gap-1.5 border border-surface0 bg-crust px-2 py-0.5 text-text">
                      <span
                        className="h-2 w-2 rounded-full"
                        style={{ backgroundColor: dotColor }}
                      />
                      {displayLang}
                    </span>
                    {project.highlights.map((item) => (
                      <span
                        key={item}
                        className="border border-surface0/80 bg-mantle px-2 py-0.5 text-subtext0"
                      >
                        {item}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Copyable Install Command or Repo Link */}
                <div className="mt-4 flex items-center justify-between gap-2 border border-surface0 bg-crust px-3 py-2 font-mono text-[11px]">
                  {project.installCommand.startsWith('http') ? (
                    <a
                      href={project.installCommand}
                      target="_blank"
                      rel="noreferrer noopener"
                      onClick={() => playSfx('click')}
                      className="min-w-0 flex-1 truncate text-cyan underline decoration-cyan/40 underline-offset-2 transition hover:text-amber hover:decoration-amber"
                    >
                      {project.installCommand}
                    </a>
                  ) : (
                    <code className="min-w-0 flex-1 truncate text-phosphor">
                      <span className="mr-1.5 select-none text-overlay1">$</span>
                      {project.installCommand}
                    </code>
                  )}
                  <button
                    type="button"
                    onClick={() => void handleCopyInstall(project.slug, project.installCommand)}
                    className={`flex shrink-0 cursor-pointer items-center gap-1 border px-2 py-0.5 text-[10px] transition ${
                      isCopied
                        ? 'border-phosphor bg-phosphor/15 text-phosphor'
                        : 'border-surface0 bg-panel text-subtext0 hover:border-amber hover:text-amber'
                    }`}
                  >
                    {isCopied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                    <span>{isCopied ? 'COPIED' : 'COPY'}</span>
                  </button>
                </div>
              </article>
            )
          })}
        </div>
      </section>

      {/* Live GitHub Repos & Gists Split */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Live Public Repositories (paginated 10 per page) */}
        <section
          aria-label="Repositórios públicos no GitHub"
          className="tmux-pane flex flex-col justify-between lg:col-span-8"
        >
          <div>
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-surface0 bg-mantle px-4 py-3">
              <div className="flex items-center gap-2 font-mono text-xs text-cyan">
                <Code2 className="h-4 w-4" />
                <span>GITHUB_PUBLIC_REPOS ({filteredRepos.length})</span>
              </div>

              <div className="flex flex-wrap items-center gap-2 font-mono text-[11px]">
                <label className="relative flex items-center">
                  <Search className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-overlay1" />
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="filtrar repo..."
                    className="w-36 border border-surface0 bg-crust py-1 pr-2.5 pl-8 text-text placeholder:text-overlay0 focus:border-cyan focus:outline-none sm:w-44"
                  />
                </label>

                <button
                  type="button"
                  onClick={() => {
                    playSfx('click')
                    setSortBy((s) => (s === 'stars' ? 'pushed' : 'stars'))
                  }}
                  className="cursor-pointer border border-surface0 bg-panel px-2.5 py-1 text-subtext1 transition hover:border-amber hover:text-amber"
                >
                  SORT: {sortBy === 'stars' ? 'STARS' : 'PUSHED'}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    playSfx('click')
                    setHideForks((f) => !f)
                  }}
                  className={`cursor-pointer border px-2.5 py-1 transition ${
                    hideForks
                      ? 'border-phosphor/50 bg-phosphor/10 text-phosphor'
                      : 'border-surface0 bg-panel text-subtext0'
                  }`}
                >
                  {hideForks ? 'ORIGINALS' : 'ALL (+FORKS)'}
                </button>
              </div>
            </div>

            {reposState?.error && (
              <div className="border-b border-surface0 bg-amber/10 px-4 py-2 font-mono text-[11px] text-amber">
                [WARN] {reposState.error}
              </div>
            )}

            <div className="divide-y divide-surface0">
              {loading && !reposState ? (
                <div className="p-6 font-mono text-xs text-subtext0">
                  Consultando api.github.com/users/rodrigocnascimento/repos...
                </div>
              ) : paginatedRepos.length === 0 ? (
                <div className="p-6 font-mono text-xs text-overlay1">
                  Nenhum repositório corresponde ao filtro atual.
                </div>
              ) : (
                paginatedRepos.map((repo) => (
                  <a
                    key={repo.id}
                    href={repo.html_url}
                    target="_blank"
                    rel="noreferrer noopener"
                    onClick={() => playSfx('click')}
                    className="group flex flex-col justify-between gap-2 px-4 py-3 transition hover:bg-mantle/80 sm:flex-row sm:items-center"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
                        <span className="font-semibold text-text group-hover:text-amber">
                          {repo.name}
                        </span>
                        {repo.language && (
                          <span className="border border-surface0 bg-crust px-1.5 py-0.5 text-[10px] text-cyan">
                            {repo.language}
                          </span>
                        )}
                        {repo.fork && (
                          <span className="text-[10px] text-overlay1">[fork]</span>
                        )}
                      </div>
                      <p className="mt-1 line-clamp-1 font-sans text-xs text-subtext0">
                        {repo.description ?? 'Repositório público sem descrição.'}
                      </p>
                    </div>

                    <div className="flex shrink-0 items-center gap-3 font-mono text-[11px] text-subtext0">
                      <span className="flex items-center gap-1 text-amber">
                        <Star className="h-3 w-3" />
                        {repo.stargazers_count}
                      </span>
                      <span className="flex items-center gap-1">
                        <GitFork className="h-3 w-3" />
                        {repo.forks_count}
                      </span>
                      <span className="hidden text-[10px] text-overlay1 sm:inline">
                        {new Date(repo.pushed_at).toLocaleDateString('pt-BR')}
                      </span>
                    </div>
                  </a>
                ))
              )}
            </div>
          </div>

          {/* Repos Pagination Bar (10 per page) */}
          {filteredRepos.length > PAGE_SIZE && (
            <div className="flex items-center justify-between border-t border-surface0 bg-mantle px-4 py-2.5 font-mono text-[11px]">
              <span className="text-overlay1">
                {(safeReposPage - 1) * PAGE_SIZE + 1}–
                {Math.min(safeReposPage * PAGE_SIZE, filteredRepos.length)} de{' '}
                {filteredRepos.length}
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={safeReposPage <= 1}
                  onClick={() => {
                    playSfx('click')
                    setReposPage((p) => Math.max(1, p - 1))
                  }}
                  className="flex cursor-pointer items-center gap-1 border border-surface0 bg-panel px-2 py-1 text-subtext1 transition hover:border-cyan hover:text-cyan disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                  <span>PREV</span>
                </button>
                <span className="text-text">
                  {safeReposPage} / {totalReposPages}
                </span>
                <button
                  type="button"
                  disabled={safeReposPage >= totalReposPages}
                  onClick={() => {
                    playSfx('click')
                    setReposPage((p) => Math.min(totalReposPages, p + 1))
                  }}
                  className="flex cursor-pointer items-center gap-1 border border-surface0 bg-panel px-2 py-1 text-subtext1 transition hover:border-cyan hover:text-cyan disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <span>NEXT</span>
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          )}
        </section>

        {/* Live GitHub Gists (paginated 10 per page) */}
        <section
          aria-label="Gists públicos no GitHub"
          className="tmux-pane flex flex-col justify-between lg:col-span-4"
        >
          <div>
            <div className="flex items-center justify-between border-b border-surface0 bg-mantle px-4 py-3 font-mono text-xs">
              <span className="flex items-center gap-2 text-amber">
                <FileCode2 className="h-4 w-4" />
                GISTS ({allGists.length})
              </span>
              <span className="text-[10px] text-overlay1">TTL 20m</span>
            </div>

            <div className="divide-y divide-surface0">
              {loading && !gistsState ? (
                <div className="p-5 font-mono text-xs text-subtext0">
                  Consultando api.github.com/users/rodrigocnascimento/gists...
                </div>
              ) : paginatedGists.length === 0 ? (
                <div className="p-5 font-mono text-xs text-overlay1">
                  Nenhum Gist público retornado no momento.
                </div>
              ) : (
                paginatedGists.map((gist) => {
                  const files = Object.values(gist.files)
                  const primary = files[0]
                  return (
                    <a
                      key={gist.id}
                      href={gist.html_url}
                      target="_blank"
                      rel="noreferrer noopener"
                      onClick={() => playSfx('click')}
                      className="group block px-4 py-3 transition hover:bg-mantle/80"
                    >
                      <div className="flex items-center justify-between gap-2 font-mono text-xs">
                        <span className="truncate font-semibold text-phosphor group-hover:text-amber">
                          {primary?.filename ?? gist.id}
                        </span>
                        <ExternalLink className="h-3 w-3 shrink-0 text-overlay1 group-hover:text-amber" />
                      </div>
                      {gist.description && (
                        <p className="mt-1 line-clamp-2 font-sans text-xs text-subtext0">
                          {gist.description}
                        </p>
                      )}
                      <div className="mt-2 flex items-center justify-between font-mono text-[10px] text-overlay1">
                        <span>{primary?.language ?? 'Snippet'}</span>
                        <span>{new Date(gist.updated_at).toLocaleDateString('pt-BR')}</span>
                      </div>
                    </a>
                  )
                })
              )}
            </div>
          </div>

          {/* Gists Pagination Bar (10 per page) */}
          {allGists.length > PAGE_SIZE && (
            <div className="flex items-center justify-between border-t border-surface0 bg-mantle px-4 py-2.5 font-mono text-[11px]">
              <span className="text-overlay1">
                {(safeGistsPage - 1) * PAGE_SIZE + 1}–
                {Math.min(safeGistsPage * PAGE_SIZE, allGists.length)} / {allGists.length}
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={safeGistsPage <= 1}
                  onClick={() => {
                    playSfx('click')
                    setGistsPage((p) => Math.max(1, p - 1))
                  }}
                  aria-label="Página anterior de gists"
                  className="flex cursor-pointer items-center border border-surface0 bg-panel px-2 py-1 text-subtext1 transition hover:border-amber hover:text-amber disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                </button>
                <span className="text-text">
                  {safeGistsPage}/{totalGistsPages}
                </span>
                <button
                  type="button"
                  disabled={safeGistsPage >= totalGistsPages}
                  onClick={() => {
                    playSfx('click')
                    setGistsPage((p) => Math.min(totalGistsPages, p + 1))
                  }}
                  aria-label="Próxima página de gists"
                  className="flex cursor-pointer items-center border border-surface0 bg-panel px-2 py-1 text-subtext1 transition hover:border-amber hover:text-amber disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  )
}

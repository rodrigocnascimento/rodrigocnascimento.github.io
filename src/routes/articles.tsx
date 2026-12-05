import { useCallback, useEffect, useMemo, useState } from 'react'
import { createFileRoute } from '@tanstack/react-router'
import {
  BookOpen,
  Calendar,
  Clock,
  ExternalLink,
  Heart,
  MessageSquare,
  RefreshCw,
  Tag,
} from 'lucide-react'
import { useUi } from '~/context/ui-context'
import {
  fetchDevToArticles,
  formatCacheAge,
  type CachedFetchResult,
} from '~/lib/api-cache'
import { FALLBACK_ARTICLES, type DevToArticle } from '~/lib/data'

export const Route = createFileRoute('/articles')({
  head: () => ({
    meta: [{ title: 'rodrigo.is-a.dev // [2:articles]' }],
  }),
  component: ArticlesPage,
})

function ArticlesPage() {
  const { playSfx } = useUi()

  const [state, setState] = useState<CachedFetchResult<DevToArticle[]>>({
    data: FALLBACK_ARTICLES,
    source: 'fallback',
    updatedAt: 0,
  })
  const [loading, setLoading] = useState(true)
  const [activeTag, setActiveTag] = useState<string>('all')

  const loadArticles = useCallback(async (force = false) => {
    setLoading(true)
    const result = await fetchDevToArticles(force)
    setState(result)
    setLoading(false)
  }, [])

  useEffect(() => {
    void loadArticles(false)
  }, [loadArticles])

  const tagCounts = useMemo(() => {
    const counts = new Map<string, number>()
    for (const article of state.data) {
      for (const rawTag of article.tag_list ?? []) {
        const tag = rawTag.toLowerCase()
        counts.set(tag, (counts.get(tag) ?? 0) + 1)
      }
    }
    return [...counts.entries()].sort((a, b) => b[1] - a[1])
  }, [state.data])

  const filteredArticles = useMemo(() => {
    if (activeTag === 'all') return state.data
    return state.data.filter((article) =>
      (article.tag_list ?? []).some((t) => t.toLowerCase() === activeTag),
    )
  }, [state.data, activeTag])

  return (
    <div className="space-y-6">
      {/* Header */}
      <header className="tmux-pane flex flex-col justify-between gap-4 p-4 sm:flex-row sm:items-center sm:p-5">
        <div>
          <div className="font-mono text-[11px] tracking-widest text-cyan uppercase">
            [2:articles] // ARTIGOS TÉCNICOS (DEV.TO)
          </div>
          <h1 className="mt-1 font-mono text-xl font-bold text-text sm:text-2xl">
            Notas de Engenharia, Sistemas &amp; Arquitetura
          </h1>
          <p className="mt-1 max-w-2xl font-sans text-xs text-subtext0 sm:text-sm">
            Feed sincronizado com <code className="font-mono text-cyan">dev.to/api/articles</code>{' '}
            em cache local de 20 minutos, com fallback estático automático quando offline.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 font-mono text-[11px]">
          <span className="border border-surface0 bg-crust px-2.5 py-1.5 text-subtext0">
            FEED:{' '}
            <span
              className={
                state.source === 'live'
                  ? 'text-phosphor'
                  : state.source === 'cache'
                    ? 'text-cyan'
                    : 'text-amber'
              }
            >
              {state.source.toUpperCase()}
            </span>
            {state.updatedAt > 0 ? ` (${formatCacheAge(state.updatedAt)})` : ''}
          </span>
          <button
            type="button"
            disabled={loading}
            onClick={() => {
              playSfx('command')
              void loadArticles(true)
            }}
            className="flex cursor-pointer items-center gap-1.5 border border-cyan/60 bg-cyan/10 px-3 py-1.5 text-cyan transition hover:bg-cyan hover:text-crust disabled:opacity-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>SYNC DEV.TO</span>
          </button>
        </div>
      </header>

      {state.error && (
        <div className="border border-amber/40 bg-amber/10 px-4 py-2.5 font-mono text-xs text-amber">
          [NOTICE] {state.error}
        </div>
      )}

      {/* Interactive #tag Filter Bar */}
      <section aria-label="Filtro por tags" className="tmux-pane p-3.5">
        <div className="flex flex-wrap items-center gap-1.5 font-mono text-xs">
          <span className="mr-1.5 flex items-center gap-1 text-[11px] text-overlay1 uppercase">
            <Tag className="h-3.5 w-3.5 text-amber" />
            filter:
          </span>
          <button
            type="button"
            onClick={() => {
              playSfx('click')
              setActiveTag('all')
            }}
            className={`cursor-pointer border px-2.5 py-1 text-[11px] transition ${
              activeTag === 'all'
                ? 'border-amber bg-amber/15 font-semibold text-amber'
                : 'border-surface0 bg-crust text-subtext0 hover:border-surface1 hover:text-text'
            }`}
          >
            #all ({state.data.length})
          </button>

          {tagCounts.map(([tag, count]) => {
            const active = activeTag === tag
            return (
              <button
                key={tag}
                type="button"
                onClick={() => {
                  playSfx('click')
                  setActiveTag(tag)
                }}
                className={`cursor-pointer border px-2.5 py-1 text-[11px] transition ${
                  active
                    ? 'border-cyan bg-cyan/15 font-semibold text-cyan'
                    : 'border-surface0 bg-crust text-subtext0 hover:border-surface1 hover:text-text'
                }`}
              >
                #{tag} <span className="text-overlay1">({count})</span>
              </button>
            )
          })}
        </div>
      </section>

      {/* Articles Grid */}
      <section aria-label="Lista de artigos" className="grid grid-cols-1 gap-5 md:grid-cols-2">
        {filteredArticles.map((article) => {
          const cover = article.cover_image || article.social_image || null
          const formattedDate = new Intl.DateTimeFormat('pt-BR', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
          }).format(new Date(article.published_at))

          return (
            <article
              key={article.id}
              className="tmux-pane tmux-pane-hover flex flex-col overflow-hidden"
            >
              {/* Cover Image or Minimalist TUI Technical Fallback Banner */}
              {cover ? (
                <a
                  href={article.url}
                  target="_blank"
                  rel="noreferrer noopener"
                  onClick={() => playSfx('click')}
                  className="relative block h-44 w-full overflow-hidden border-b border-surface0 bg-crust"
                >
                  <img
                    src={cover}
                    alt={article.title}
                    loading="lazy"
                    className="h-full w-full object-cover opacity-90 transition duration-300 hover:scale-[1.02] hover:opacity-100"
                  />
                </a>
              ) : (
                <div className="relative flex h-32 items-end justify-between border-b border-surface0 bg-crust p-4 font-mono">
                  <div className="pointer-events-none absolute inset-0 opacity-20">
                    <svg className="h-full w-full" aria-hidden="true">
                      <defs>
                        <pattern
                          id={`grid-${article.id}`}
                          width="20"
                          height="20"
                          patternUnits="userSpaceOnUse"
                        >
                          <path
                            d="M 20 0 L 0 0 0 20"
                            fill="none"
                            stroke="#89b4fa"
                            strokeWidth="0.6"
                          />
                        </pattern>
                      </defs>
                      <rect width="100%" height="100%" fill={`url(#grid-${article.id})`} />
                    </svg>
                  </div>
                  <div className="relative z-10 flex items-center gap-2 text-xs text-cyan">
                    <BookOpen className="h-4 w-4 text-amber" />
                    <span>DEV.TO // TECHNICAL DISPATCH</span>
                  </div>
                  <span className="relative z-10 text-[10px] text-overlay1">
                    ID:{article.id}
                  </span>
                </div>
              )}

              {/* Content */}
              <div className="flex flex-1 flex-col justify-between p-4 sm:p-5">
                <div>
                  <div className="mb-2 flex flex-wrap items-center gap-3 font-mono text-[11px] text-overlay1">
                    <span className="flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5 text-cyan" />
                      {formattedDate}
                    </span>
                    <span className="flex items-center gap-1 text-phosphor">
                      <Clock className="h-3.5 w-3.5" />
                      {article.reading_time_minutes} min read
                    </span>
                  </div>

                  <h2 className="font-mono text-base font-bold leading-snug text-text">
                    <a
                      href={article.url}
                      target="_blank"
                      rel="noreferrer noopener"
                      onClick={() => playSfx('click')}
                      className="transition hover:text-amber"
                    >
                      {article.title}
                    </a>
                  </h2>

                  <p className="mt-2 line-clamp-3 font-sans text-xs leading-relaxed text-subtext0 sm:text-sm">
                    {article.description}
                  </p>
                </div>

                <div className="mt-4 space-y-3 border-t border-surface0 pt-3">
                  {/* Tags */}
                  <div className="flex flex-wrap gap-1.5 font-mono text-[10px]">
                    {(article.tag_list ?? []).map((tag) => (
                      <button
                        key={tag}
                        type="button"
                        onClick={() => {
                          playSfx('click')
                          setActiveTag(tag.toLowerCase())
                        }}
                        className="cursor-pointer border border-surface0 bg-crust px-2 py-0.5 text-cyan transition hover:border-amber hover:text-amber"
                      >
                        #{tag}
                      </button>
                    ))}
                  </div>

                  {/* Stats + Read CTA */}
                  <div className="flex items-center justify-between font-mono text-[11px]">
                    <div className="flex items-center gap-4 text-subtext0">
                      <span className="flex items-center gap-1 text-red">
                        <Heart className="h-3.5 w-3.5" />
                        {article.positive_reactions_count}
                      </span>
                      <span className="flex items-center gap-1 text-cyan">
                        <MessageSquare className="h-3.5 w-3.5" />
                        {article.comments_count}
                      </span>
                    </div>

                    <a
                      href={article.url}
                      target="_blank"
                      rel="noreferrer noopener"
                      onClick={() => playSfx('click')}
                      className="flex items-center gap-1 text-amber transition hover:underline"
                    >
                      <span>READ ON DEV.TO</span>
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  </div>
                </div>
              </div>
            </article>
          )
        })}
      </section>
    </div>
  )
}

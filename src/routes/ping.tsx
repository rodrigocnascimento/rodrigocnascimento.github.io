import { useMemo, useState, type FormEvent } from 'react'
import { createFileRoute } from '@tanstack/react-router'
import {
  Check,
  Copy,
  ExternalLink,
  GitBranch,
  Github,
  Globe,
  Mail,
  Send,
  Terminal,
  AlertCircle,
} from 'lucide-react'
import { useUi } from '~/context/ui-context'
import { PROFILE } from '~/lib/data'

export const Route = createFileRoute('/ping')({
  head: () => ({
    meta: [{ title: 'rodrigo.is-a.dev // [4:ping]' }],
  }),
  component: PingContactPage,
})

interface PingPayload {
  sender: string
  email: string
  subject: string
  message: string
}

interface SimulatedResponse {
  status: string
  latencyMs: number
  requestId: string
  timestamp: string
  body: {
    ok: boolean
    node: string
    mode: string
    received: PingPayload
    next_step: string
  }
}

const ENDPOINT = 'https://rodrigo.is-a.dev/api/ping'

function shellSingleQuoteEscape(value: string): string {
  return value.replace(/'/g, "'\\''")
}

function PingContactPage() {
  const { playSfx } = useUi()

  const [payload, setPayload] = useState<PingPayload>({
    sender: '',
    email: '',
    subject: 'Arquitetura / Projeto / Café',
    message: '',
  })
  const [errors, setErrors] = useState<Partial<Record<keyof PingPayload, string>>>({})
  const [copiedCurl, setCopiedCurl] = useState(false)
  const [response, setResponse] = useState<SimulatedResponse | null>(null)
  const [sending, setSending] = useState(false)

  const jsonBody = useMemo(
    () =>
      JSON.stringify(
        {
          sender: payload.sender.trim() || 'Ada Lovelace',
          email: payload.email.trim() || 'ada@analytical-engine.dev',
          subject: payload.subject.trim() || 'Arquitetura / Projeto / Café',
          message:
            payload.message.trim() ||
            'Olá Rodrigo, gostaria de conversar sobre sistemas distribuídos.',
        },
        null,
        2,
      ),
    [payload],
  )

  const curlCommand = useMemo(() => {
    const escapedJson = shellSingleQuoteEscape(jsonBody)
    return [
      `curl -i -X POST '${ENDPOINT}' \\`,
      `  -H 'Content-Type: application/json' \\`,
      `  -H 'Accept: application/json' \\`,
      `  -H 'X-Client: rodrigo-tui-kulala/2.0' \\`,
      `  -d '${escapedJson}'`,
    ].join('\n')
  }, [jsonBody])

  const validate = (): boolean => {
    const nextErrors: Partial<Record<keyof PingPayload, string>> = {}
    if (payload.sender.trim().length < 2) {
      nextErrors.sender = 'Informe seu nome (mínimo 2 caracteres).'
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(payload.email.trim())) {
      nextErrors.email = 'Informe um endereço de e-mail válido.'
    }
    if (payload.subject.trim().length < 3) {
      nextErrors.subject = 'Informe um assunto (mínimo 3 caracteres).'
    }
    if (payload.message.trim().length < 10) {
      nextErrors.message = 'Escreva uma mensagem com pelo menos 10 caracteres.'
    }
    setErrors(nextErrors)
    return Object.keys(nextErrors).length === 0
  }

  const handleCopyCurl = async () => {
    try {
      await navigator.clipboard.writeText(curlCommand)
      playSfx('success')
      setCopiedCurl(true)
      window.setTimeout(() => setCopiedCurl(false), 2000)
    } catch {
      playSfx('error')
    }
  }

  const handleSend = (e: FormEvent) => {
    e.preventDefault()
    if (!validate()) {
      playSfx('error')
      return
    }

    playSfx('command')
    setSending(true)

    const latencyMs = Math.floor(18 + Math.random() * 24)
    const reqId = `req_${Math.random().toString(36).slice(2, 10)}`

    window.setTimeout(() => {
      setResponse({
        status: 'HTTP/2 200 OK',
        latencyMs,
        requestId: reqId,
        timestamp: new Date().toISOString(),
        body: {
          ok: true,
          node: 'github-pages-static-simulator',
          mode: 'client-side-validation-passed',
          received: {
            sender: payload.sender.trim(),
            email: payload.email.trim(),
            subject: payload.subject.trim(),
            message: payload.message.trim(),
          },
          next_step:
            'Site 100% estático sem backend: use o botão "OPEN IN PROTONMAIL / MAIL CLIENT" ou um dos links diretos ao lado para entrega imediata.',
        },
      })
      setSending(false)
      playSfx('success')
    }, 260)
  }

  const mailtoHref = useMemo(() => {
    const subject = encodeURIComponent(`[rodrigo.is-a.dev] ${payload.subject.trim() || 'Ping'}`)
    const body = encodeURIComponent(
      `De: ${payload.sender.trim()} (${payload.email.trim()})\n\n${payload.message.trim()}`,
    )
    return `${PROFILE.links.protonmail}?subject=${subject}&body=${body}`
  }, [payload])

  return (
    <div className="space-y-6">
      {/* Header */}
      <header className="tmux-pane flex flex-col justify-between gap-4 p-4 sm:flex-row sm:items-center sm:p-5">
        <div>
          <div className="font-mono text-[11px] tracking-widest text-mauve uppercase">
            [4:ping] // CONTATO &amp; KULALA HTTP REQUEST BUILDER
          </div>
          <h1 className="mt-1 font-mono text-xl font-bold text-text sm:text-2xl">
            POST {ENDPOINT}
          </h1>
          <p className="mt-1 max-w-2xl font-sans text-xs text-subtext0 sm:text-sm">
            Monte sua requisição estilo Kulala/cURL, valide o payload client-side, copie o comando
            pronto para terminal ou acione diretamente os canais abaixo.
          </p>
        </div>

        <button
          type="button"
          onClick={() => void handleCopyCurl()}
          className={`flex shrink-0 cursor-pointer items-center gap-2 border px-3.5 py-2 font-mono text-xs font-semibold transition ${
            copiedCurl
              ? 'border-phosphor bg-phosphor/15 text-phosphor'
              : 'border-amber/70 bg-amber/10 text-amber hover:bg-amber hover:text-crust'
          }`}
        >
          {copiedCurl ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
          <span>{copiedCurl ? 'CURL COPIED' : 'COPY AS CURL'}</span>
        </button>
      </header>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Left: Kulala Request Builder Form */}
        <section aria-label="Construtor de requisição HTTP" className="tmux-pane lg:col-span-7">
          <div className="flex items-center justify-between border-b border-surface0 bg-mantle px-4 py-2.5 font-mono text-xs">
            <div className="flex items-center gap-2">
              <span className="bg-amber px-1.5 py-0.5 text-[10px] font-bold text-crust">POST</span>
              <span className="truncate text-text">{ENDPOINT}</span>
            </div>
            <span className="hidden text-[10px] text-overlay1 sm:inline">HTTP/2 · JSON</span>
          </div>

          <form onSubmit={handleSend} noValidate className="space-y-4 p-4 sm:p-5">
            {/* Readonly Headers Block */}
            <div className="border border-surface0 bg-crust p-3 font-mono text-[11px] leading-relaxed">
              <div className="mb-1 text-[10px] text-overlay1"># REQUEST HEADERS</div>
              <div>
                <span className="text-cyan">Content-Type</span>:{' '}
                <span className="text-subtext1">application/json</span>
              </div>
              <div>
                <span className="text-cyan">Accept</span>:{' '}
                <span className="text-subtext1">application/json</span>
              </div>
              <div>
                <span className="text-cyan">X-Client</span>:{' '}
                <span className="text-phosphor">rodrigo-tui-kulala/2.0</span>
              </div>
            </div>

            {/* Structured JSON Fields */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="ping-sender"
                  className="mb-1.5 block font-mono text-[11px] text-subtext0"
                >
                  sender <span className="text-amber">*</span>
                </label>
                <input
                  id="ping-sender"
                  type="text"
                  value={payload.sender}
                  onChange={(e) => {
                    setPayload((p) => ({ ...p, sender: e.target.value }))
                    if (errors.sender) setErrors((prev) => ({ ...prev, sender: undefined }))
                  }}
                  placeholder="Seu nome ou handle"
                  className="w-full border border-surface0 bg-crust px-3 py-2 font-mono text-xs text-text placeholder:text-overlay0 focus:border-amber focus:outline-none"
                />
                {errors.sender && (
                  <p className="mt-1 flex items-center gap-1 font-mono text-[11px] text-red">
                    <AlertCircle className="h-3 w-3 shrink-0" />
                    {errors.sender}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="ping-email"
                  className="mb-1.5 block font-mono text-[11px] text-subtext0"
                >
                  email <span className="text-amber">*</span>
                </label>
                <input
                  id="ping-email"
                  type="email"
                  value={payload.email}
                  onChange={(e) => {
                    setPayload((p) => ({ ...p, email: e.target.value }))
                    if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }))
                  }}
                  placeholder="voce@dominio.dev"
                  className="w-full border border-surface0 bg-crust px-3 py-2 font-mono text-xs text-text placeholder:text-overlay0 focus:border-amber focus:outline-none"
                />
                {errors.email && (
                  <p className="mt-1 flex items-center gap-1 font-mono text-[11px] text-red">
                    <AlertCircle className="h-3 w-3 shrink-0" />
                    {errors.email}
                  </p>
                )}
              </div>
            </div>

            <div>
              <label
                htmlFor="ping-subject"
                className="mb-1.5 block font-mono text-[11px] text-subtext0"
              >
                subject <span className="text-amber">*</span>
              </label>
              <input
                id="ping-subject"
                type="text"
                value={payload.subject}
                onChange={(e) => {
                  setPayload((p) => ({ ...p, subject: e.target.value }))
                  if (errors.subject) setErrors((prev) => ({ ...prev, subject: undefined }))
                }}
                placeholder="Assunto do contato"
                className="w-full border border-surface0 bg-crust px-3 py-2 font-mono text-xs text-text placeholder:text-overlay0 focus:border-amber focus:outline-none"
              />
              {errors.subject && (
                <p className="mt-1 flex items-center gap-1 font-mono text-[11px] text-red">
                  <AlertCircle className="h-3 w-3 shrink-0" />
                  {errors.subject}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="ping-message"
                className="mb-1.5 block font-mono text-[11px] text-subtext0"
              >
                message <span className="text-amber">*</span>
              </label>
              <textarea
                id="ping-message"
                rows={4}
                value={payload.message}
                onChange={(e) => {
                  setPayload((p) => ({ ...p, message: e.target.value }))
                  if (errors.message) setErrors((prev) => ({ ...prev, message: undefined }))
                }}
                placeholder="Conte sobre o sistema, desafio técnico ou proposta..."
                className="w-full resize-y border border-surface0 bg-crust px-3 py-2 font-mono text-xs text-text placeholder:text-overlay0 focus:border-amber focus:outline-none"
              />
              {errors.message && (
                <p className="mt-1 flex items-center gap-1 font-mono text-[11px] text-red">
                  <AlertCircle className="h-3 w-3 shrink-0" />
                  {errors.message}
                </p>
              )}
            </div>

            {/* Live cURL Preview */}
            <div className="border border-surface0 bg-crust p-3">
              <div className="mb-2 flex items-center justify-between font-mono text-[10px] text-overlay1">
                <span className="flex items-center gap-1.5">
                  <Terminal className="h-3 w-3 text-phosphor" />
                  GENERATED CURL COMMAND
                </span>
                <span>READY FOR ZSH/BASH</span>
              </div>
              <pre className="overflow-x-auto font-mono text-[11px] leading-relaxed text-phosphor">
                {curlCommand}
              </pre>
            </div>

            {/* Actions */}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="submit"
                disabled={sending}
                className="flex cursor-pointer items-center gap-2 border border-phosphor bg-phosphor/15 px-4 py-2 font-mono text-xs font-bold text-phosphor transition hover:bg-phosphor hover:text-crust disabled:opacity-50"
              >
                <Send className="h-3.5 w-3.5" />
                <span>{sending ? 'DISPATCHING...' : 'EXECUTE POST /api/ping'}</span>
              </button>

              <button
                type="button"
                onClick={() => void handleCopyCurl()}
                className="flex cursor-pointer items-center gap-2 border border-surface0 bg-panel px-4 py-2 font-mono text-xs text-subtext1 transition hover:border-amber hover:text-amber"
              >
                {copiedCurl ? <Check className="h-3.5 w-3.5 text-phosphor" /> : <Copy className="h-3.5 w-3.5" />}
                <span>{copiedCurl ? 'COPIED!' : 'COPY AS CURL'}</span>
              </button>
            </div>
          </form>
        </section>

        {/* Right: Simulated HTTP/2 Response + Direct Channels */}
        <div className="flex flex-col gap-5 lg:col-span-5">
          {/* Response Pane */}
          <section aria-label="Resposta HTTP simulada" className="tmux-pane flex-1">
            <div className="flex items-center justify-between border-b border-surface0 bg-mantle px-4 py-2.5 font-mono text-xs">
              <span className="text-subtext0">RESPONSE BUFFER</span>
              {response ? (
                <span className="font-bold text-phosphor">
                  {response.status} · {response.latencyMs}ms
                </span>
              ) : (
                <span className="text-overlay1">IDLE // WAITING</span>
              )}
            </div>

            <div className="p-4 font-mono text-xs">
              {!response ? (
                <div className="space-y-2 text-overlay1">
                  <p>&gt; Preencha os campos e clique em EXECUTE POST /api/ping.</p>
                  <p>
                    &gt; A validação ocorre 100% no browser e retorna uma simulação fiel de{' '}
                    <span className="text-phosphor">HTTP/2 200 OK</span>.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="border border-phosphor/40 bg-phosphor/10 p-3 text-[11px] leading-relaxed text-phosphor">
                    <div className="font-bold">{response.status}</div>
                    <div className="text-subtext1">content-type: application/json; charset=utf-8</div>
                    <div className="text-subtext1">x-request-id: {response.requestId}</div>
                    <div className="text-subtext1">x-runtime: static-github-pages (0ms server)</div>
                    <div className="text-subtext1">date: {response.timestamp}</div>
                  </div>

                  <pre className="overflow-x-auto border border-surface0 bg-crust p-3 text-[11px] leading-relaxed text-cyan">
                    {JSON.stringify(response.body, null, 2)}
                  </pre>

                  <a
                    href={mailtoHref}
                    onClick={() => playSfx('click')}
                    className="inline-flex items-center gap-2 border border-amber/70 bg-amber/12 px-3 py-2 text-[11px] font-semibold text-amber transition hover:bg-amber hover:text-crust"
                  >
                    <Mail className="h-3.5 w-3.5" />
                    <span>OPEN IN PROTONMAIL / MAIL CLIENT</span>
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              )}
            </div>
          </section>

          {/* Direct Links Panel */}
          <section aria-label="Canais diretos de contato" className="tmux-pane p-4 sm:p-5">
            <div className="mb-3 border-b border-surface0 pb-2 font-mono text-xs text-amber">
              DIRECT_ENDPOINTS // CANAIS OFICIAIS
            </div>
            <div className="space-y-2 font-mono text-xs">
              <a
                href={PROFILE.links.protonmail}
                onClick={() => playSfx('click')}
                className="flex items-center justify-between border border-surface0 bg-crust px-3 py-2.5 text-text transition hover:border-amber hover:text-amber"
              >
                <span className="flex items-center gap-2.5">
                  <Mail className="h-4 w-4 text-mauve" />
                  <span>ProtonMail</span>
                </span>
                <span className="flex items-center gap-1.5 text-[11px] text-subtext0">
                  hello@rodrigo.is-a.dev
                  <ExternalLink className="h-3 w-3" />
                </span>
              </a>

              <a
                href={PROFILE.links.forgejo}
                target="_blank"
                rel="noreferrer noopener"
                onClick={() => playSfx('click')}
                className="flex items-center justify-between border border-surface0 bg-crust px-3 py-2.5 text-text transition hover:border-phosphor hover:text-phosphor"
              >
                <span className="flex items-center gap-2.5">
                  <GitBranch className="h-4 w-4 text-amber" />
                  <span>Forgejo (Self-Hosted)</span>
                </span>
                <span className="flex items-center gap-1.5 text-[11px] text-subtext0">
                  git.homelaberson.space/neosoro
                  <ExternalLink className="h-3 w-3" />
                </span>
              </a>

              <a
                href={PROFILE.links.github}
                target="_blank"
                rel="noreferrer noopener"
                onClick={() => playSfx('click')}
                className="flex items-center justify-between border border-surface0 bg-crust px-3 py-2.5 text-text transition hover:border-phosphor hover:text-phosphor"
              >
                <span className="flex items-center gap-2.5">
                  <Github className="h-4 w-4 text-phosphor" />
                  <span>GitHub</span>
                </span>
                <span className="flex items-center gap-1.5 text-[11px] text-subtext0">
                  @rodrigocnascimento
                  <ExternalLink className="h-3 w-3" />
                </span>
              </a>

              <a
                href={PROFILE.links.codeberg}
                target="_blank"
                rel="noreferrer noopener"
                onClick={() => playSfx('click')}
                className="flex items-center justify-between border border-surface0 bg-crust px-3 py-2.5 text-text transition hover:border-cyan hover:text-cyan"
              >
                <span className="flex items-center gap-2.5">
                  <Globe className="h-4 w-4 text-cyan" />
                  <span>Codeberg</span>
                </span>
                <span className="flex items-center gap-1.5 text-[11px] text-subtext0">
                  codeberg.org/rodrigocnascimento
                  <ExternalLink className="h-3 w-3" />
                </span>
              </a>

              <a
                href={PROFILE.links.x}
                target="_blank"
                rel="noreferrer noopener"
                onClick={() => playSfx('click')}
                className="flex items-center justify-between border border-surface0 bg-crust px-3 py-2.5 text-text transition hover:border-amber hover:text-amber"
              >
                <span className="flex items-center gap-2.5">
                  <Terminal className="h-4 w-4 text-amber" />
                  <span>X (Twitter)</span>
                </span>
                <span className="flex items-center gap-1.5 text-[11px] text-subtext0">
                  @_whiletruedo
                  <ExternalLink className="h-3 w-3" />
                </span>
              </a>
            </div>
          </section>
        </div>
      </div>
    </div>
  )
}

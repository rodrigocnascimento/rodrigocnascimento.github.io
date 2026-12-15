export interface CuratedProject {
  slug: string
  name: string
  category:
    | 'CLI / AST'
    | 'Browser / DevTools'
    | 'Infra / Ops'
    | 'SQL / Data'
    | 'TUI / Docs'
    | 'Desktop / Tauri'
    | 'WebHID / 3D'
  language: string
  tagline: string
  description: string
  installCommand: string
  repoUrl: string
  homepage?: string
  icon?: string
  highlights: string[]
}

export interface HomelabLayer {
  id: string
  step: string
  name: string
  shortLabel: string
  zone: 'EDGE' | 'MESH' | 'INGRESS' | 'HOST' | 'WORKLOADS'
  latencyBudget: string
  summary: string
  role: string
  activeStack: string[]
  hardening: string[]
  metrics: { label: string; value: string }[]
}

export interface DevToArticle {
  id: number
  title: string
  description: string
  url: string
  cover_image: string | null
  social_image?: string | null
  published_at: string
  readable_publish_date: string
  reading_time_minutes: number
  positive_reactions_count: number
  comments_count: number
  tag_list: string[]
}

export interface GitHubRepo {
  id: number
  name: string
  full_name: string
  html_url: string
  homepage: string | null
  description: string | null
  language: string | null
  stargazers_count: number
  forks_count: number
  pushed_at: string
  topics?: string[]
  fork: boolean
  archived: boolean
}

export interface GitHubGist {
  id: string
  html_url: string
  description: string | null
  created_at: string
  updated_at: string
  public: boolean
  files: Record<
    string,
    {
      filename: string
      type: string
      language: string | null
      size: number
      raw_url: string
    }
  >
}

export const PROFILE = {
  handle: 'rodrigocnascimento',
  displayName: 'Rodrigo Nascimento',
  domain: 'rodrigo.is-a.dev',
  role: 'Senior Backend & Systems Engineer',
  experience: '20+ YRS CODING',
  location: 'BELÉM, PA // BR',
  timezone: 'America/Belem',
  fuel: 'MOKA 500ML/DAY',
  inputDevice: 'SILAKKA54 <40G',
  host: 'hal9000',
  motto: 'while (true) { build(); ship(); learn(); repeat(); }',
  esaon: 'ESAON :: Estacione, Sente, Alimente-se, Oriente-se e Navegue.',
  links: {
    protonmail: 'mailto:hello@rodrigo.is-a.dev',
    protonmailDisplay: 'hello@rodrigo.is-a.dev',
    github: 'https://github.com/rodrigocnascimento',
    forgejo: 'https://git.homelaberson.space/neosoro',
    codeberg: 'https://codeberg.org/rodrigocnascimento',
    x: 'https://x.com/_whiletruedo',
    devto: 'https://dev.to/rodrigocnascimento',
  },
} as const

export const CURATED_PROJECTS: CuratedProject[] = [
  {
    slug: 'pocketvault',
    name: 'pocketvault',
    category: 'Desktop / Tauri',
    language: 'Rust / TypeScript',
    tagline: 'Gerenciador desktop de ROMs e mídias para R36S e EmulationStation',
    description:
      'App desktop Windows feito com Tauri (Rust + TypeScript) que navega backups extensos com prévia de capa/vídeo, copia jogos para o cartão SD com gravação atômica (.pvpart + fsync), checagem de espaço em disco e gera um gamelist.xml enxuto.',
    installCommand: 'https://github.com/rodrigocnascimento/pocketvault/releases/latest',
    repoUrl: 'https://github.com/rodrigocnascimento/pocketvault',
    icon: '/projects/pocketvault.png',
    highlights: ['Tauri + Rust', 'Atomic SD Copy', 'gamelist.xml'],
  },
  {
    slug: 'rawkey',
    name: 'rawkey',
    category: 'WebHID / 3D',
    language: 'TypeScript',
    tagline: 'Estúdio web para teclados QMK, VIA e Vial com WebHID e preview 2.5D/3D',
    description:
      'Configurador em tempo real direto no navegador (ao vivo via WebHID ou offline) com palco interativo em Three.js, suporte ao split Silakka54, gestão de layers QMK e import/export de keymaps .json e backups .vil.',
    installCommand: 'git clone https://github.com/rodrigocnascimento/rawkey.git',
    repoUrl: 'https://github.com/rodrigocnascimento/rawkey',
    icon: '/projects/rawkey.png',
    highlights: ['WebHID Live', 'Three.js 2.5D/3D', 'Silakka54 / QMK'],
  },
  {
    slug: 'datasidekick',
    name: 'datasidekick',
    category: 'Browser / DevTools',
    language: 'TypeScript',
    tagline: 'Visual Chrome Side Panel para inspecionar e editar Browser Storage',
    description:
      'Extensão open-source com painel lateral estruturado em árvore JSON para pesquisar, editar, importar e depurar localStorage e sessionStorage sem ruído.',
    installCommand: 'git clone https://github.com/rodrigocnascimento/datasidekick.git',
    repoUrl: 'https://github.com/rodrigocnascimento/datasidekick',
    homepage: 'https://datasidekick.site',
    highlights: ['JSON Tree Editor', 'Diff & Instant Search', 'Zero Tracking'],
  },
  {
    slug: 'sql-sage',
    name: 'sql-sage',
    category: 'SQL / Data',
    language: 'Go',
    tagline: 'Análise estática e diagnóstico inteligente para consultas SQL críticas',
    description:
      'Ferramenta orientada a engenheiros de backend para inspecionar planos de execução, identificar gargalos em índices PostgreSQL e sugerir reescritas seguras.',
    installCommand: 'git clone https://git.homelaberson.space/neosoro/sql-sage.git',
    repoUrl: 'https://git.homelaberson.space/neosoro/sql-sage',
    highlights: ['AST SQL Parser', 'PostgreSQL Explain', 'Self-Hosted Forgejo'],
  },
  {
    slug: 'patcha',
    name: 'patcha',
    category: 'CLI / AST',
    language: 'TypeScript',
    tagline: 'Aplicação determinística e segura de patches em repositórios e dependências',
    description:
      'CLI focado em automação de manutenção de código: valida hunks, aplica transformações controladas e preserva a rastreabilidade no fluxo Git.',
    installCommand: 'npx patcha --check',
    repoUrl: 'https://github.com/rodrigocnascimento/patcha',
    highlights: ['Deterministic Diffs', 'Dry-Run Mode', 'Fast CLI'],
  },
  {
    slug: 'zshellcheck',
    name: 'zshellcheck',
    category: 'CLI / AST',
    language: 'Python',
    tagline: 'Linter estático e verificação sintática especializada para scripts Zsh',
    description:
      'Ferramenta em Python que analisa scripts Zsh, opções, hooks e expansões específicas que linters POSIX tradicionais ignoram, trazendo confiabilidade a dotfiles e scripts operacionais.',
    installCommand: 'https://github.com/rodrigocnascimento/zshellcheck',
    repoUrl: 'https://github.com/rodrigocnascimento/zshellcheck',
    highlights: ['Python', 'Zsh Native Rules', 'Static Analysis'],
  },
  {
    slug: 'cf-tunnels',
    name: 'cf-tunnels',
    category: 'Infra / Ops',
    language: 'Shell',
    tagline: 'Automação CLI para Cloudflare Tunnels com integração nativa systemd',
    description:
      'Provisiona, gerencia e monitora túneis Zero-Trust expondo serviços self-hosted sem abrir portas públicas de entrada no roteador ou firewall.',
    installCommand: 'git clone https://github.com/rodrigocnascimento/cf-tunnels.git',
    repoUrl: 'https://github.com/rodrigocnascimento/cf-tunnels',
    highlights: ['Zero Inbound Ports', 'systemd Units', 'Idempotent Ops'],
  },
  {
    slug: 'signature',
    name: 'rodrigocnascimento',
    category: 'TUI / Docs',
    language: 'Node.js',
    tagline: 'Cartão de visitas CLI executável direto no terminal via npx',
    description:
      'Pacote minimalista publicado no npm com box-drawing ANSI e links diretos para portfólio, artigos, código-fonte e canais de contato.',
    installCommand: 'npx rodrigocnascimento',
    repoUrl: 'https://github.com/rodrigocnascimento/signature',
    highlights: ['Instant npx Card', 'ANSI Box-Drawing', 'Zero Bloat'],
  },
]

export const HOMELAB_LAYERS: HomelabLayer[] = [
  {
    id: 'cloudflare-edge',
    step: '01',
    name: 'Cloudflare Edge & Workers',
    shortLabel: 'CF Edge',
    zone: 'EDGE',
    latencyBudget: '~14ms edge',
    summary: 'Perímetro global Anycast, mitigação DDoS, WAF e roteamento DNSSEC.',
    role: 'Primeira barreira de terminação TLS 1.3 e filtragem de tráfego malicioso antes de qualquer pacote tocar o túnel privado.',
    activeStack: [
      'Cloudflare DNSSEC + Proxy Orange-Cloud',
      'Cloudflare Access (Zero-Trust Identity)',
      'WAF Managed Rules + Rate Limiting',
      'Workers Edge Redirects & Security Headers',
    ],
    hardening: [
      'TLS 1.3 estrito com HSTS Preload e certificados Origin renovados automaticamente',
      'Bloqueio geográfico / ASN seletivo para rotas administrativas internas',
      'Zero exposição do IP residencial real — nenhum registro A público aponta para o host',
      'Policies de Zero-Trust exigindo autenticação prévia em painéis de telemetria',
    ],
    metrics: [
      { label: 'EXPOSED WAN PORTS', value: '0 / 65535' },
      { label: 'TLS MODE', value: 'STRICT 1.3' },
      { label: 'EDGE CACHE', value: 'ANYCAST' },
    ],
  },
  {
    id: 'tunnel-mesh',
    step: '02',
    name: 'Cloudflared & Tailscale Mesh',
    shortLabel: 'Tunnel Mesh',
    zone: 'MESH',
    latencyBudget: '~28ms tunnel',
    summary: 'Transporte criptografado outbound-only para tráfego público e malha WireGuard privada.',
    role: 'Separa totalmente o plano público (cloudflared outbound-only) do plano de gerenciamento SSH/administração (Tailscale WireGuard P2P).',
    activeStack: [
      'cloudflared daemon (systemd hardened)',
      'Tailscale WireGuard Mesh + MagicDNS',
      'Tailscale ACLs (Tag-based Least Privilege)',
      'Headscale / Exit-Node fallback',
    ],
    hardening: [
      'Conexões 100% iniciadas de dentro para fora (NAT traversal sem port-forwarding)',
      'SSH acessível exclusivamente via interface tailscale0 com autenticação por chave Ed25519',
      'Isolamento de tags na ACL impedindo movimento lateral entre estações e servidor',
      'Rotação automática de credenciais efêmeras e expiração de sessões administrativas',
    ],
    metrics: [
      { label: 'INGRESS PATH', value: 'OUTBOUND ONLY' },
      { label: 'ADMIN PLANE', value: 'WIREGUARD' },
      { label: 'SSH PUBLIC', value: 'DENIED' },
    ],
  },
  {
    id: 'caddy-proxy',
    step: '03',
    name: 'Caddy Reverse Proxy',
    shortLabel: 'Caddy Proxy',
    zone: 'INGRESS',
    latencyBudget: '<2ms local',
    summary: 'Roteamento HTTP/2 & HTTP/3 interno, mTLS local e injeção de headers defensivos.',
    role: 'Despacha requisições dos túneis e da malha privada para os respectivos serviços em containers, aplicando compressão zstd/gzip e logging estruturado em JSON.',
    activeStack: [
      'Caddy v2 (Caddyfile versionado via Git)',
      'Internal PKI / ACME DNS-01 Challenge',
      'Structured JSON Access Logs',
      'Upstream Healthchecks & Circuit Breakers',
    ],
    hardening: [
      'Headers CSP, X-Frame-Options, Referrer-Policy e Permissions-Policy centralizados',
      'Socket de admin da API do Caddy restrito estritamente ao loopback 127.0.0.1',
      'Timeouts curtos de leitura/header contra ataques slowloris e conexões zumbis',
      'Execução sem privilégios de root com capability mínima CAP_NET_BIND_SERVICE',
    ],
    metrics: [
      { label: 'PROTOCOLS', value: 'H2 / H3 QUIC' },
      { label: 'CONFIG', value: 'GITOPS' },
      { label: 'LOG FORMAT', value: 'JSON' },
    ],
  },
  {
    id: 'bare-metal-hal9000',
    step: '04',
    name: 'Bare-Metal Host hal9000',
    shortLabel: 'hal9000',
    zone: 'HOST',
    latencyBudget: '0.1ms kernel',
    summary: 'Servidor Debian Linux soberano provisionado de forma declarativa com Ansible.',
    role: 'Base física de computação e armazenamento persistente para todo o homelab, rodando 24/7 com baixo consumo térmico e backups criptografados offsite.',
    activeStack: [
      'Debian Stable (Minimal Netinstall)',
      'Ansible Playbooks (Idempotent Provisioning)',
      'nftables Firewall + Fail2ban',
      'Restic / Borg Encrypted Backups + SMARTd',
    ],
    hardening: [
      'Kernel sysctl endurecido (ASLR, rp_filter, SYN cookies, ptrace_scope restrito)',
      'Unattended-upgrades para patches críticos de segurança + monitoramento de reboot',
      'Firewall nftables em política default-drop para tráfego de entrada não-malha',
      'Snapshots periódicos testados + verificação de integridade de disco via NVMe SMART',
    ],
    metrics: [
      { label: 'OS BASE', value: 'DEBIAN STABLE' },
      { label: 'PROVISIONING', value: 'ANSIBLE' },
      { label: 'FIREWALL', value: 'NFTABLES DROP' },
    ],
  },
  {
    id: 'podman-k3s',
    step: '05',
    name: 'Rootless Podman & K3s',
    shortLabel: 'Podman / K3s',
    zone: 'WORKLOADS',
    latencyBudget: 'isolated ns',
    summary: 'Workloads conteinerizados sem daemon root, Quadlets systemd e cluster K3s leve.',
    role: 'Executa bancos de dados (PostgreSQL, Redis), observabilidade, automações e serviços pessoais com isolamento forte de namespaces e limites de cgroups v2.',
    activeStack: [
      'Podman Rootless + systemd Quadlets',
      'K3s Lightweight Kubernetes (Lab & Staging)',
      'PostgreSQL 17 + Redis + Prometheus/Grafana',
      'Pasta / Slirp4netns Rootless Networking',
    ],
    hardening: [
      'Zero daemon rodando como root — user namespaces mapeiam UID interno para sem privilégio',
      'Containers em modo --read-only com --cap-drop=ALL e no-new-privileges habilitado',
      'Redes bridge segregadas por domínio (db-net sem acesso direto à internet)',
      'Quotas estritas de CPU/RAM via cgroups v2 evitando exaustão do host hal9000',
    ],
    metrics: [
      { label: 'RUNTIME', value: 'ROOTLESS' },
      { label: 'CAPS', value: 'DROP=ALL' },
      { label: 'ORCHESTRATION', value: 'QUADLET / K3S' },
    ],
  },
]

export const FALLBACK_ARTICLES: DevToArticle[] = [
  {
    id: 900001,
    title: 'Arquitetura Soberana no Homelab: Debian, Rootless Podman e Cloudflare Tunnels',
    description:
      'Como estruturar serviços self-hosted em bare-metal sem abrir nenhuma porta pública no roteador, combinando Tailscale, Caddy e containers rootless.',
    url: 'https://dev.to/rodrigocnascimento',
    cover_image: null,
    published_at: '2025-11-18T14:00:00Z',
    readable_publish_date: 'Nov 18, 2025',
    reading_time_minutes: 8,
    positive_reactions_count: 42,
    comments_count: 7,
    tag_list: ['homelab', 'linux', 'podman', 'devops'],
  },
  {
    id: 900002,
    title: 'Construindo CLIs e Ferramentas de Análise Estática (AST) em Go e TypeScript',
    description:
      'Lições práticas de 20+ anos em engenharia de sistemas sobre parsers, diagnósticos claros para desenvolvedores e automação determinística.',
    url: 'https://dev.to/rodrigocnascimento',
    cover_image: null,
    published_at: '2025-09-04T12:30:00Z',
    readable_publish_date: 'Sep 4, 2025',
    reading_time_minutes: 6,
    positive_reactions_count: 35,
    comments_count: 5,
    tag_list: ['go', 'typescript', 'cli', 'architecture'],
  },
  {
    id: 900003,
    title: 'PostgreSQL em Produção: Índices, EXPLAIN ANALYZE e Armadilhas Silenciosas',
    description:
      'Guia direto ao ponto sobre leitura de planos de execução, redução de contenção de locks e tuning orientado por telemetria real.',
    url: 'https://dev.to/rodrigocnascimento',
    cover_image: null,
    published_at: '2025-06-21T16:15:00Z',
    readable_publish_date: 'Jun 21, 2025',
    reading_time_minutes: 10,
    positive_reactions_count: 61,
    comments_count: 11,
    tag_list: ['postgres', 'sql', 'backend', 'performance'],
  },
  {
    id: 900004,
    title: 'Fluxo de Trabalho Minimalista: Neovim, Tmux e Teclado Split Silakka54',
    description:
      'Como reduzir atrito cognitivo e latência motora no dia a dia de engenharia de software com atalhos modais e ferramentas orientadas a terminal.',
    url: 'https://dev.to/rodrigocnascimento',
    cover_image: null,
    published_at: '2025-03-10T10:00:00Z',
    readable_publish_date: 'Mar 10, 2025',
    reading_time_minutes: 5,
    positive_reactions_count: 29,
    comments_count: 4,
    tag_list: ['neovim', 'tmux', 'productivity', 'linux'],
  },
]

// OSINT Capture-The-Flag engine (100% client-side, Web Crypto SHA-256 verification)

export type SecurityLevel = 0 | 1 | 2

export type AuditStage = 'RECON' | 'DECODE' | 'LEVEL' | 'DNS' | 'AUTH' | 'BREACH'

export interface AuditTrailEvent {
  id: string
  timestamp: number
  stage: AuditStage
  command: string
  detail: string
}

export interface CtfClueLog {
  id: 'dig' | 'into' | 'target'
  plain: string
  b64: string
  timestamp: string
  service: string
  message: string
}

export const CTF_CLUES: CtfClueLog[] = [
  {
    id: 'dig',
    plain: 'dig',
    b64: 'ZGln', // btoa('dig')
    timestamp: '2026-12-05T19:41:08.114Z',
    service: 'muthur-auditd[412]',
    message: 'WARN  zone-probe opcode=QUERY frame_b64=ZGln status=DEFERRED',
  },
  {
    id: 'into',
    plain: 'into',
    b64: 'aW50bw==', // btoa('into')
    timestamp: '2026-12-05T19:42:19.602Z',
    service: 'edge-relay[887]',
    message: 'INFO  tunnel-route directive_b64=aW50bw== hop=cf-edge-02 latency=14ms',
  },
  {
    id: 'target',
    plain: '_cf.rodrigo.is-a.dev',
    b64: 'X2NmLnJvZHJpZ28uaXMtYS5kZXY=', // btoa('_cf.rodrigo.is-a.dev')
    timestamp: '2026-12-05T19:43:51.947Z',
    service: 'dns-syncd[904]',
    message: 'NOTICE internal-record fqdn_b64=X2NmLnJvZHJpZ28uaXMtYS5kZXY= ttl=300',
  },
]

export const MUTHUR_SERVER_LOGS: Array<{
  timestamp: string
  service: string
  level: 'INFO' | 'WARN' | 'NOTICE' | 'ERR'
  text: string
  highlightB64?: string
}> = [
  {
    timestamp: '2026-12-05T19:40:02.011Z',
    service: 'systemd[1]',
    level: 'INFO',
    text: 'Started MU-TH-UR 6000 Telemetry Daemon (read-only interface 2037).',
  },
  {
    timestamp: '2026-12-05T19:40:17.488Z',
    service: 'caddy[218]',
    level: 'INFO',
    text: 'tls.handshake sni=rodrigo.is-a.dev proto=h3 cipher=TLS_AES_256_GCM_SHA384',
  },
  {
    timestamp: CTF_CLUES[0].timestamp,
    service: CTF_CLUES[0].service,
    level: 'WARN',
    text: CTF_CLUES[0].message,
    highlightB64: CTF_CLUES[0].b64,
  },
  {
    timestamp: '2026-12-05T19:41:44.329Z',
    service: 'cloudflared[519]',
    level: 'INFO',
    text: 'Registered tunnel connection connIndex=2 location=gru01 protocol=quic',
  },
  {
    timestamp: CTF_CLUES[1].timestamp,
    service: CTF_CLUES[1].service,
    level: 'INFO',
    text: CTF_CLUES[1].message,
    highlightB64: CTF_CLUES[1].b64,
  },
  {
    timestamp: '2026-12-05T19:43:05.712Z',
    service: 'sshd[702]',
    level: 'ERR',
    text: 'Connection closed by authenticating user admin 100.64.0.18 port 54912 [preauth]',
  },
  {
    timestamp: CTF_CLUES[2].timestamp,
    service: CTF_CLUES[2].service,
    level: 'NOTICE',
    text: CTF_CLUES[2].message,
    highlightB64: CTF_CLUES[2].b64,
  },
  {
    timestamp: '2026-12-05T19:44:12.004Z',
    service: 'pam_unix[941]',
    level: 'WARN',
    text: 'privilege escalation required: decode audit frames & inspect DNS token hint',
  },
]

export const BASE64_HELP_TEXT = [
  'Usage: base64 [OPTION]... [FILE]',
  'Base64 decode standard input to standard output.',
  '',
  '  -d, --decode    decode data',
  '      --help      display this help and exit',
  '',
  'Examples:',
  '  echo "ZGln" | base64 -d',
].join('\n')

export const SUDO_HELP_TEXT = [
  'sudo - execute a command as another user (privilege escalation)',
  '',
  'Usage:',
  '  sudo su             Escalate privileges to MU-TH-UR 6000 root shell',
  '  sudo summon cats    Invoke feline patrol agents over the shell',
  '  sudo --help         Display this help message and exit',
  '',
  'Security Notice:',
  '  Privilege escalation requires the salted session token discovered via OSINT.',
].join('\n')

export const ADMIN_HELP_TEXT = [
  'MU-TH-UR 6000 // PRIVILEGED ADMIN INTERFACE (ROOT ACCESS)',
  '',
  'Usage:',
  '  admin               Open compromised MU-TH-UR 6000 breach overlay',
  '  admin console       Mount restricted root control panel (/admin)',
  '  admin --help        Display this privileged command manual',
  '  admin reset         Wipe breach state and restart CTF from Security Level 0',
].join('\n')

export function getBreachRank(durationMs: number | null): {
  grade: string
  title: string
  color: string
} {
  const sec = (durationMs ?? 0) / 1000
  if (sec <= 30) return { grade: 'S+', title: 'ZERO-DAY PHANTOM', color: '#f38ba8' }
  if (sec <= 60) return { grade: 'S', title: 'ELITE INTRUDER', color: '#fab387' }
  if (sec <= 120) return { grade: 'A+', title: 'SHADOW OPERATOR', color: '#a6e3a1' }
  if (sec <= 300) return { grade: 'A', title: 'NETRUNNER', color: '#89b4fa' }
  return { grade: 'B+', title: 'PERSISTENT RECON', color: '#cba6f7' }
}

export async function sha256Hex(input: string): Promise<string> {
  const bytes = new TextEncoder().encode(input)
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const hashBuffer = await crypto.subtle.digest('SHA-256', bytes)
    return Array.from(new Uint8Array(hashBuffer))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('')
  }
  // Fallback pure-JS SHA-256 only if non-secure context lacks crypto.subtle
  return fallbackSha256(bytes)
}

function fallbackSha256(message: Uint8Array): string {
  const K = [
    0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
    0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
    0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
    0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
    0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
    0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
    0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
    0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
  ]
  const H = [
    0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19,
  ]
  const l = message.length
  const bitLen = l * 8
  const paddedLen = Math.ceil((l + 9) / 64) * 64
  const padded = new Uint8Array(paddedLen)
  padded.set(message)
  padded[l] = 0x80
  const view = new DataView(padded.buffer)
  view.setUint32(paddedLen - 4, bitLen >>> 0, false)
  view.setUint32(paddedLen - 8, Math.floor(bitLen / 0x100000000), false)

  const W = new Uint32Array(64)
  const rotr = (x: number, n: number) => (x >>> n) | (x << (32 - n))

  for (let offset = 0; offset < paddedLen; offset += 64) {
    for (let i = 0; i < 16; i++) W[i] = view.getUint32(offset + i * 4, false)
    for (let i = 16; i < 64; i++) {
      const s0 = rotr(W[i - 15], 7) ^ rotr(W[i - 15], 18) ^ (W[i - 15] >>> 3)
      const s1 = rotr(W[i - 2], 17) ^ rotr(W[i - 2], 19) ^ (W[i - 2] >>> 10)
      W[i] = (W[i - 16] + s0 + W[i - 7] + s1) >>> 0
    }
    let [a, b, c, d, e, f, g, h] = H
    for (let i = 0; i < 64; i++) {
      const S1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25)
      const ch = (e & f) ^ (~e & g)
      const temp1 = (h + S1 + ch + K[i] + W[i]) >>> 0
      const S0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22)
      const maj = (a & b) ^ (a & c) ^ (b & c)
      const temp2 = (S0 + maj) >>> 0
      h = g
      g = f
      f = e
      e = (d + temp1) >>> 0
      d = c
      c = b
      b = a
      a = (temp1 + temp2) >>> 0
    }
    H[0] = (H[0] + a) >>> 0
    H[1] = (H[1] + b) >>> 0
    H[2] = (H[2] + c) >>> 0
    H[3] = (H[3] + d) >>> 0
    H[4] = (H[4] + e) >>> 0
    H[5] = (H[5] + f) >>> 0
    H[6] = (H[6] + g) >>> 0
    H[7] = (H[7] + h) >>> 0
  }
  return H.map((v) => v.toString(16).padStart(8, '0')).join('')
}

export function decodeBase64String(input: string): { ok: true; text: string } | { ok: false; error: string } {
  const cleaned = input.trim().replace(/\s+/g, '')
  if (!cleaned) {
    return { ok: false, error: 'base64: invalid input' }
  }
  try {
    const binary = atob(cleaned)
    const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0))
    const decoded = new TextDecoder('utf-8', { fatal: false }).decode(bytes)
    return { ok: true, text: decoded }
  } catch {
    return { ok: false, error: 'base64: invalid input' }
  }
}

export interface DigResult {
  output: string
  unlockedClue?: boolean
  tokenPlain?: string
  headerId?: number
}

function generateRandomIps(count = 4): string[] {
  const baseA = 104 + Math.floor(Math.random() * 82)
  const baseB = 16 + Math.floor(Math.random() * 190)
  const baseC = 10 + Math.floor(Math.random() * 200)
  const startD = 100 + Math.floor(Math.random() * 120)
  return Array.from({ length: count }, (_, idx) => `${baseA}.${baseB}.${baseC}.${startD + idx}`)
}

function formatDigTimestamp(): string {
  const now = new Date()
  return now.toUTCString().replace('GMT', '-03')
}

export function runFakeDig(rawArgs: string[]): DigResult {
  const args = rawArgs.filter((arg) => !arg.startsWith('+') && !arg.startsWith('@'))
  const target = args.find((arg) => arg.includes('.'))?.toLowerCase()
  const recordType =
    args
      .find((arg) => ['A', 'AAAA', 'TXT', 'MX', 'NS'].includes(arg.toUpperCase()))
      ?.toUpperCase() ?? 'A'
  const isShort = rawArgs.includes('+short')

  if (!target) {
    return { output: 'usage: dig [@global-server] [domain] [q-type] [+opt...]' }
  }

  const isCtfTarget = target === '_cf.rodrigo.is-a.dev'

  if (!isCtfTarget) {
    const randomIp = generateRandomIps(1)[0]
    return {
      output: isShort
        ? randomIp
        : [
            `; <<>> DiG 9.20.21-1~deb13u1-Debian <<>> ${target} ${recordType}`,
            ';; global options: +cmd',
            ';; Got answer:',
            `;; ->>HEADER<<- opcode: QUERY, status: NOERROR, id: ${Math.floor(10000 + Math.random() * 50000)}`,
            `;; flags: qr rd ra; QUERY: 1, ANSWER: 1, AUTHORITY: 0, ADDITIONAL: 1`,
            '',
            ';; QUESTION SECTION:',
            `;${target}.`.padEnd(32) + `IN\t${recordType}`,
            '',
            ';; ANSWER SECTION:',
            `${target}.`.padEnd(28) + `300\tIN\tA\t${randomIp}`,
            '',
            ';; Query time: 18 msec',
            ';; SERVER: 100.100.100.100#53(100.100.100.100) (UDP)',
            `;; WHEN: ${formatDigTimestamp()}`,
            ';; MSG SIZE  rcvd: 64',
          ].join('\n'),
    }
  }

  const headerId = Math.floor(10000 + Math.random() * 50000)
  const tokenPlain = `glittering-prizes-${headerId}`
  const tokenB64 = btoa(tokenPlain)
  const ips = generateRandomIps(4)
  const queryMs = 19 + Math.floor(Math.random() * 32)

  if (isShort) {
    return {
      output: [...ips, `"x-token-hint=${tokenB64}"`].join('\n'),
      unlockedClue: true,
      tokenPlain,
      headerId,
    }
  }

  const fqdn = `${target}.`
  const answerLines = ips.map((ip) => `${fqdn.padEnd(26)} 300   IN   A     ${ip}`)
  const txtLine = `${fqdn.padEnd(26)} 300   IN   TXT   "x-token-hint=${tokenB64}"`

  const answers = recordType === 'TXT' ? [txtLine] : answerLines
  const msgSize = 109 + tokenB64.length

  return {
    output: [
      `; <<>> DiG 9.20.21-1~deb13u1-Debian <<>> ${target}${recordType !== 'A' ? ` ${recordType}` : ''}`,
      ';; global options: +cmd',
      ';; Got answer:',
      `;; ->>HEADER<<- opcode: QUERY, status: NOERROR, id: ${headerId}`,
      `;; flags: qr rd ra ad; QUERY: 1, ANSWER: ${answers.length}, AUTHORITY: 0, ADDITIONAL: 1`,
      '',
      ';; OPT PSEUDOSECTION:',
      '; EDNS: version: 0, flags:; udp: 1232',
      `; x-token-hint: ${tokenB64}`,
      '',
      ';; QUESTION SECTION:',
      `;${fqdn.padEnd(31)} IN   ${recordType}`,
      '',
      ';; ANSWER SECTION:',
      ...answers,
      '',
      `;; Query time: ${queryMs} msec`,
      ';; SERVER: 100.100.100.100#53(100.100.100.100) (UDP)',
      `;; WHEN: ${formatDigTimestamp()}`,
      `;; MSG SIZE  rcvd: ${msgSize}`,
    ].join('\n'),
    unlockedClue: true,
    tokenPlain,
    headerId,
  }
}

export function formatElapsedTimer(ms: number): string {
  const safe = Math.max(0, ms)
  const totalSec = Math.floor(safe / 1000)
  const mins = Math.floor(totalSec / 60)
  const secs = totalSec % 60
  const tenths = Math.floor((safe % 1000) / 100)
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}.${tenths}`
}

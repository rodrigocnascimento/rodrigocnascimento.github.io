# rodrigo.is-a.dev

Portfólio pessoal e hub técnico de **Rodrigo Nascimento** (`@rodrigocnascimento`), construído como aplicação **100% estática** com **TanStack Start + Nitro (`preset: 'static'`) + Tailwind CSS** para hospedagem no **GitHub Pages**.

## Arquitetura (Static-First)

- **Framework:** TanStack Start + TanStack Router + React 19 + TypeScript
- **Build Estático:** Vite + Nitro (`preset: 'static'`) com prerendering habilitado exportando HTML/CSS/JS puros em `.output/public` e fallback `404.html` para deep-linking no GitHub Pages
- **Zero Server Runtime:** Sem `createServerFn` ou runtime Node.js em produção — toda interatividade (shell Zsh emulado, cache de 20 minutos em `localStorage` para APIs públicas do GitHub e DEV.to, sintetizador de áudio mecânico via Web Audio API e atalhos globais Vim) executa no browser após a hidratação
- **Estética:** Catppuccin Mocha + Fósforo (`#11111B`, `#1E1E2E`, `#FAB387`, `#A6E3A1`, `#89B4FA`) inspirada em Neovim, Tmux e Lualine

## Rotas

| Tecla | Tab Tmux | Rota | Conteúdo |
| :---: | :--- | :--- | :--- |
| `1` | `[0:boot]` | `/` | Telemetria ao vivo (`America/Belem`), `fastfetch` e `<InteractiveShell />` |
| `2` | `[1:systems]` | `/systems` | Projetos curados (GitHub + Forgejo) + API pública do GitHub paginada (10/página) |
| `3` | `[2:articles]` | `/articles` | Artigos DEV.to com filtro `#tag`, cache 20m e fallback estático offline |
| `4` | `[3:homelab]` | `/homelab` | Pipeline clicável de 5 camadas da arquitetura soberana (`hal9000`) |
| `5` | `[4:ping]` | `/ping` | Construtor HTTP Kulala/cURL (`POST /api/ping`) e links diretos |

## Comandos Locais

```bash
npm install
npm run dev        # Servidor de desenvolvimento Vite
npm run typecheck  # Verificação TypeScript
npm run build      # Gera .output/public + 404.html + CNAME + .nojekyll
```

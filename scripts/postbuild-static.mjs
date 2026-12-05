import { copyFileSync, existsSync, mkdirSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'

const publicDir = resolve(process.cwd(), 'public')
const outputPublicDir = resolve(process.cwd(), '.output/public')

if (!existsSync(outputPublicDir)) {
  mkdirSync(outputPublicDir, { recursive: true })
}

// Ensure 404.html exists for GitHub Pages SPA deep-linking fallback
const indexPath = resolve(outputPublicDir, 'index.html')
const notFoundPath = resolve(outputPublicDir, '404.html')

if (existsSync(indexPath)) {
  copyFileSync(indexPath, notFoundPath)
  console.log('[postbuild] Generated .output/public/404.html from index.html')
} else {
  console.error('[postbuild] Missing .output/public/index.html — prerender may not have run!')
  process.exit(1)
}

// Ensure CNAME, .nojekyll, robots.txt, and humans.txt are present in .output/public
for (const file of ['CNAME', '.nojekyll', 'robots.txt', 'humans.txt']) {
  const src = resolve(publicDir, file)
  const dest = resolve(outputPublicDir, file)
  if (existsSync(src) && !existsSync(dest)) {
    copyFileSync(src, dest)
    console.log(`[postbuild] Copied public/${file} -> .output/public/${file}`)
  }
}

const nojekyllDest = resolve(outputPublicDir, '.nojekyll')
if (!existsSync(nojekyllDest)) {
  writeFileSync(nojekyllDest, '')
  console.log('[postbuild] Created .output/public/.nojekyll')
}

// L'app di prova apre le schermate pubblicate su GitHub Pages.
import { readFileSync, writeFileSync } from 'node:fs'
const [owner, repo] = process.env.GITHUB_REPOSITORY.split('/')
const c = JSON.parse(readFileSync('capacitor.config.json', 'utf8'))
c.server = { url: `https://${owner.toLowerCase()}.github.io/${repo}/` }
writeFileSync('capacitor.config.json', JSON.stringify(c, null, 2))
console.log(c.server.url)

import { copyFileSync } from 'node:fs'

// GitHub Pages serves 404.html for unknown paths. Serving the built app shell
// there lets React Router resolve deep links such as /chirak/schemes/....
copyFileSync('dist/index.html', 'dist/404.html')
console.log('SPA fallback written to dist/404.html')

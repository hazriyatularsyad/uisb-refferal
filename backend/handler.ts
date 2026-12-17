// handler: Vercel entry. Bundled by `npm run build` into api/index.js (our code only, node_modules stay external), served as the /api function.
import { app } from './src/app.ts'

export default { fetch: app.fetch }

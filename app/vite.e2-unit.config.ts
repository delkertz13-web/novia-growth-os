import { defineConfig } from 'vitest/config'
import { resolve } from 'node:path'
export default defineConfig({resolve:{alias:{'@novia/runtime':resolve('src/app/demo.ts'),'@novia/shell':resolve('src/app/demo-shell.tsx'),'@novia/extra':resolve('src/app/demo-routes.tsx')}},test:{environment:'node',include:['src/**/*.test.ts']}})

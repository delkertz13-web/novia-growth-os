/** Banc natif manuel explicitement séparé des suites automatiques. */
import { defineConfig } from 'vitest/config'
export default defineConfig({ test: { environment: 'node', include: ['server/qa/native.qa.ts'], globalSetup: ['server/test/pg-global.ts'], fileParallelism: false, maxWorkers: 1 } })

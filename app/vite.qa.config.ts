/** Qualification navigateur additionnelle : mêmes PostgreSQL et authentification, suite normale conservée. */
import { defineConfig } from 'vitest/config'
export default defineConfig({ test: { environment: 'node', include: ['server/test/qa/onboarding.qa.ts'], globalSetup: ['server/test/pg-global.ts'], testTimeout: 180000, fileParallelism: false, maxWorkers: 1 } })

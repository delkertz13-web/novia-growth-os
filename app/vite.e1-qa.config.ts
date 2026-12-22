import { defineConfig } from 'vitest/config'
export default defineConfig({test:{environment:'node',include:['server/test/qa/acquisition.qa.ts'],globalSetup:['server/test/pg-global.ts'],fileParallelism:false,maxWorkers:1}})

import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import svgr from 'vite-plugin-svgr'
import path from 'path'

export default defineConfig({
	resolve: {
		alias: {
			'@': path.resolve(import.meta.dirname, 'src')
		}
	},
	test: {
		projects: [
			{
				extends: true,
				test: {
					name: 'unit',
					environment: 'node',
					include: ['src/**/*.test.ts'],
					exclude: ['src/**/*.dom.test.ts']
				}
			},
			{
				extends: true,
				plugins: [react(), svgr()],
				test: {
					name: 'dom',
					environment: 'jsdom',
					pool: 'vmThreads',
					include: ['src/**/*.test.tsx', 'src/**/*.dom.test.ts'],
					setupFiles: ['./src/test/setup.ts']
				}
			}
		]
	}
})

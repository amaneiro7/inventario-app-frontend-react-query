import { defineConfig } from 'vite'
import babel from '@rolldown/plugin-babel'
import react, { reactCompilerPreset } from '@vitejs/plugin-react'
import svgr from 'vite-plugin-svgr'
import path from 'path'

export default defineConfig({
	resolve: {
		dedupe: ['@tanstack/react-query'],
		alias: [
			{
				find: '@',
				replacement: path.resolve(import.meta.dirname, 'src')
			}
		]
	},
	plugins: [react(), babel({ presets: [reactCompilerPreset()] }), svgr()],
	optimizeDeps: {
		include: ['recharts', 'd3-scale', 'd3-interpolate', 'd3-shape']
	},
	build: {
		sourcemap: false,
		commonjsOptions: {
			include: [/recharts/, /node_modules/]
		},
		rolldownOptions: {
			output: {
				codeSplitting: {
					minSize: 10000,
					groups: [
						{
							name: 'vendor-react',
							test: /node_modules[\\/](react|react-dom|react-router|react-router-dom|scheduler)[\\/]/,
							priority: 40
						},
						{
							name: 'vendor-charts',
							test: /node_modules[\\/](recharts|d3-|victory-vendor)[\\/]/,
							priority: 30
						},
						{
							name: 'vendor-maps',
							test: /node_modules[\\/](react-simple-maps|topojson-client)[\\/]/,
							priority: 30
						},
						{
							name: 'vendor-ui',
							test: /node_modules[\\/](@radix-ui|lucide-react|sonner)[\\/]/,
							priority: 20
						},
						{
							name: 'vendor-query',
							test: /node_modules[\\/]@tanstack[\\/]/,
							priority: 20
						}
					]
				}
			}
		}
	}
})

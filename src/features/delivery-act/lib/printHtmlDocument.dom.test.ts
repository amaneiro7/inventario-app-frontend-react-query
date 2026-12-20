import { afterEach, describe, expect, it, vi } from 'vitest'
import { printHtmlDocument } from './printHtmlDocument'

describe('printHtmlDocument', () => {
	afterEach(() => {
		document.body.replaceChildren()
		vi.restoreAllMocks()
	})

	it('inserta contenido sanitizado por nodos DOM sin asignar innerHTML en el iframe', () => {
		const html = `<!doctype html>
<html lang="es">
<head>
	<meta charset="UTF-8" />
	<title>Acta de Entrega</title>
	<link rel="stylesheet" href="/assets/printFormats.css" />
	<link rel="stylesheet" href="https://evil.example.com/bad.css" />
</head>
<body class="print-sheet">
	<main><h1>Acta</h1><p>Equipo válido</p><script>alert(1)</script></main>
</body>
</html>`

		printHtmlDocument(html)

		const iframe = document.querySelector('iframe')
		expect(iframe).not.toBeNull()

		const iframeDoc = iframe?.contentDocument
		expect(iframeDoc?.title).toBe('Acta de Entrega')
		expect(iframeDoc?.body.className).toBe('print-sheet')

		const links = Array.from(iframeDoc?.querySelectorAll('link[rel="stylesheet"]') ?? [])
		expect(links).toHaveLength(1)
		expect(links[0]?.getAttribute('href')).toBe('/assets/printFormats.css')

		expect(iframeDoc?.body.querySelector('h1')?.textContent).toBe('Acta')
		expect(iframeDoc?.body.querySelector('p')?.textContent).toBe('Equipo válido')
		expect(iframeDoc?.body.querySelector('script')).toBeNull()
	})
})

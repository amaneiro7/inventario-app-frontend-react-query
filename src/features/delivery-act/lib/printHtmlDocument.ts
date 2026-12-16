/**
 * Imprime un documento HTML completo mediante un `<iframe>` oculto,
 * evitando bloqueadores de popups del navegador.
 */
export function printHtmlDocument(html: string): void {
	const iframe = document.createElement('iframe')
	iframe.setAttribute('aria-hidden', 'true')
	iframe.style.position = 'fixed'
	iframe.style.right = '0'
	iframe.style.bottom = '0'
	iframe.style.width = '0'
	iframe.style.height = '0'
	iframe.style.border = '0'
	iframe.style.visibility = 'hidden'

	let cleaned = false
	let fallbackTimer: number | undefined

	const cleanup = () => {
		if (cleaned) return
		cleaned = true
		if (fallbackTimer !== undefined) {
			window.clearTimeout(fallbackTimer)
		}
		if (iframe.parentNode) {
			iframe.parentNode.removeChild(iframe)
		}
	}

	const triggerPrint = async () => {
		const win = iframe.contentWindow
		const doc = iframe.contentDocument
		if (!win || !doc) {
			cleanup()
			return
		}

		// Esperar a que carguen las imágenes embebidas (ej. logo corporativo)
		const images = Array.from(doc.images)
		await Promise.all(
			images.map(img =>
				img.complete
					? Promise.resolve()
					: new Promise<void>(resolve => {
							img.addEventListener('load', () => resolve(), { once: true })
							img.addEventListener('error', () => resolve(), { once: true })
						})
			)
		)

		win.addEventListener('afterprint', cleanup, { once: true })
		fallbackTimer = window.setTimeout(cleanup, 60_000)

		win.focus()
		win.print()
	}

	iframe.addEventListener(
		'load',
		() => {
			void triggerPrint()
		},
		{ once: true }
	)

	iframe.srcdoc = html
	document.body.appendChild(iframe)
}

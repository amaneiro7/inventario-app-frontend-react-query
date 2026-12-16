const waitWithTimeout = (promise: Promise<void>, timeoutMs = 3000): Promise<void> =>
	Promise.race([
		promise,
		new Promise<void>(resolve => {
			window.setTimeout(resolve, timeoutMs)
		})
	])

const waitForStylesheets = async (doc: Document): Promise<void> => {
	const links = Array.from(doc.querySelectorAll<HTMLLinkElement>('link[rel="stylesheet"]'))
	await Promise.all(
		links.map(link => {
			if (link.sheet) {
				return Promise.resolve()
			}
			return waitWithTimeout(
				new Promise<void>(resolve => {
					link.addEventListener('load', () => resolve(), { once: true })
					link.addEventListener('error', () => resolve(), { once: true })
				})
			)
		})
	)
}

const waitForImages = async (doc: Document): Promise<void> => {
	const images = Array.from(doc.images)
	await Promise.all(
		images.map(img =>
			img.complete
				? Promise.resolve()
				: waitWithTimeout(
						new Promise<void>(resolve => {
							img.addEventListener('load', () => resolve(), { once: true })
							img.addEventListener('error', () => resolve(), { once: true })
						})
					)
		)
	)
}

/**
 * Imprime un documento HTML completo mediante un `<iframe>` oculto,
 * evitando bloqueadores de popups y estilos inline bloqueados por CSP.
 */
export function printHtmlDocument(html: string): void {
	const iframe = document.createElement('iframe')
	iframe.setAttribute('aria-hidden', 'true')
	iframe.className = 'pointer-events-none invisible fixed right-0 bottom-0 h-0 w-0 border-0'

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

		await Promise.all([waitForStylesheets(doc), waitForImages(doc)])

		if ('fonts' in doc && doc.fonts?.ready) {
			await waitWithTimeout(
				doc.fonts.ready.then(() => undefined),
				1500
			)
		}

		await new Promise<void>(resolve => {
			win.requestAnimationFrame(() => resolve())
		})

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

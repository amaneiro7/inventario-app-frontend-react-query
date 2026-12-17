import DOMPurify from 'dompurify'

interface ParsedPrintDocument {
	title: string
	stylesheetUrls: string[]
	bodyClass: string
	bodyHtml: string
}

const decodeBasicEntities = (value: string): string =>
	value
		.replace(/&amp;/g, '&')
		.replace(/&lt;/g, '<')
		.replace(/&gt;/g, '>')
		.replace(/&quot;/g, '"')
		.replace(/&#39;/g, "'")

const isSameOriginUrl = (rawUrl: string): boolean => {
	try {
		const originLocation = window.location.origin
		const resolved = new URL(rawUrl, originLocation)
		return resolved.origin === originLocation
	} catch (_error) {
		return false
	}
}

const extractDocumentParts = (html: string): ParsedPrintDocument => {
	const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)
	const title = titleMatch ? decodeBasicEntities(titleMatch[1].trim()) : ''

	const stylesheetUrls: string[] = []
	const linkRegex = /<link\b[^>]*rel=["']stylesheet["'][^>]*>/gi
	for (const tag of html.match(linkRegex) ?? []) {
		const hrefMatch = tag.match(/href=["']([^"']+)["']/i)
		if (hrefMatch?.[1]) {
			const url = decodeBasicEntities(hrefMatch[1].trim())
			if (isSameOriginUrl(url)) {
				stylesheetUrls.push(url)
			}
		}
	}

	const bodyMatch = html.match(/<body([^>]*)>([\s\S]*?)<\/body>/i)
	const bodyAttrs = bodyMatch?.[1] ?? ''
	const classMatch = bodyAttrs.match(/class=["']([^"']+)["']/i)

	return {
		title,
		stylesheetUrls,
		bodyClass: classMatch ? decodeBasicEntities(classMatch[1].trim()) : '',
		bodyHtml: bodyMatch ? bodyMatch[2] : html
	}
}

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
	const { title, stylesheetUrls, bodyClass, bodyHtml } = extractDocumentParts(html)
	const iframe = document.createElement('iframe')	
	iframe.setAttribute('aria-hidden', 'true')
	iframe.style.position = 'fixed'
	iframe.style.left = '-9999px'
	iframe.style.top = '0'
	iframe.style.width = '210mm'
	iframe.style.height = '297mm'
	iframe.style.opacity = '0'
	iframe.style.border = '0'
	iframe.style.pointerEvents = 'none'

	let cleaned = false
	let fallbackTimer: number | undefined

	const cleanup = () => {
		if (cleaned) return
		cleaned = true
		if (fallbackTimer !== undefined) {
			window.clearTimeout(fallbackTimer)
		}
		iframe.remove()
	}

	document.body.appendChild(iframe)

	const win = iframe.contentWindow
	const doc = iframe.contentDocument

	if (!win || !doc) {
		cleanup()
		return
	}

	doc.documentElement.lang = 'es'

	const meta = doc.createElement('meta')
	meta.setAttribute('charset', 'UTF-8')
	doc.head.appendChild(meta)

	if (title) {
		const titleEl = doc.createElement('title')
		titleEl.textContent = title
		doc.head.appendChild(titleEl)
	}

	for (const href of stylesheetUrls) {
		const link = doc.createElement('link')
		link.rel = 'stylesheet'
		link.href = href
		doc.head.appendChild(link)
	}

	if (bodyClass) {
		doc.body.className = bodyClass
	}

	const sanitizedFragment = DOMPurify.sanitize(bodyHtml, {
		RETURN_DOM_FRAGMENT: true
	})

	if (sanitizedFragment) {
		doc.body.replaceChildren(doc.importNode(sanitizedFragment, true))
	}

	const triggerPrint = async () => {
		await Promise.all([waitForStylesheets(doc), waitForImages(doc)])

		if ('fonts' in doc && doc.fonts?.ready) {
			await waitWithTimeout(
				doc.fonts.ready.then(() => undefined),
				1500
			)
		}

		await new Promise<void>(resolve => {
			win.requestAnimationFrame(() => win.requestAnimationFrame(() => resolve()))
		})

		win.addEventListener('afterprint', cleanup, { once: true })
		fallbackTimer = window.setTimeout(cleanup, 60_000)

		win.focus()
		win.print()
	}

	void triggerPrint()
}

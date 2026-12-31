export interface ReportColumn<T> {
	header: string
	getValue: (row: T) => unknown
}

export interface ReportSummaryCard {
	label: string
	value: string | number
}

export interface PrintTableReportOptions<T> {
	title: string
	subtitle?: string
	summaryCards?: readonly ReportSummaryCard[]
	rows: readonly T[]
	columns: readonly ReportColumn<T>[]
}

function escapeHtml(value: unknown): string {
	if (value === null || value === undefined) return ''
	return String(value)
		.replaceAll('&', '&amp;')
		.replaceAll('<', '&lt;')
		.replaceAll('>', '&gt;')
		.replaceAll('"', '&quot;')
		.replaceAll("'", '&#39;')
}

/**
 * Construye un documento HTML autocontenido para impresión / guardado en PDF.
 */
export function buildPrintableReportHtml<T>({
	title,
	subtitle,
	summaryCards = [],
	rows,
	columns
}: PrintTableReportOptions<T>): string {
	const generatedAt = new Date().toLocaleString('es-VE')

	const summaryHtml =
		summaryCards.length > 0
			? `<section class="summary">${summaryCards
					.map(
						card =>
							`<div class="kpi"><span class="kpi-label">${escapeHtml(card.label)}</span><strong class="kpi-value">${escapeHtml(card.value)}</strong></div>`
					)
					.join('')}</section>`
			: ''

	const headersHtml = columns.map(col => `<th>${escapeHtml(col.header)}</th>`).join('')
	const rowsHtml = rows
		.map(
			row =>
				`<tr>${columns.map(col => `<td>${escapeHtml(col.getValue(row))}</td>`).join('')}</tr>`
		)
		.join('')

	return `<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8" />
<title>${escapeHtml(title)}</title>
<style>
	@page { size: landscape; margin: 14mm; }
	* { box-sizing: border-box; }
	body { font-family: system-ui, -apple-system, Segoe UI, Roboto, sans-serif; color: #0f172a; margin: 0; font-size: 11px; }
	header { border-bottom: 2px solid #00357f; padding-bottom: 8px; margin-bottom: 12px; display: flex; justify-content: space-between; align-items: flex-end; gap: 12px; }
	h1 { margin: 0; font-size: 16px; color: #00357f; }
	.subtitle { margin: 3px 0 0; color: #475569; font-size: 11px; }
	.meta { color: #64748b; font-size: 10px; white-space: nowrap; }
	.summary { display: grid; grid-template-columns: repeat(auto-fit, minmax(120px, 1fr)); gap: 8px; margin-bottom: 12px; }
	.kpi { border: 1px solid #cbd5e1; border-radius: 6px; padding: 6px 8px; background: #f8fafc; }
	.kpi-label { display: block; font-size: 10px; color: #475569; }
	.kpi-value { font-size: 14px; color: #0f172a; }
	table { width: 100%; border-collapse: collapse; }
	th, td { border: 1px solid #cbd5e1; padding: 5px 7px; text-align: left; vertical-align: top; word-break: break-word; }
	th { background: #00357f; color: #ffffff; font-weight: 600; font-size: 10px; }
	tr:nth-child(even) td { background: #f8fafc; }
</style>
</head>
<body>
	<header>
		<div>
			<h1>${escapeHtml(title)}</h1>
			${subtitle ? `<p class="subtitle">${escapeHtml(subtitle)}</p>` : ''}
		</div>
		<span class="meta">Generado: ${escapeHtml(generatedAt)} · Registros: ${rows.length}</span>
	</header>
	${summaryHtml}
	<table>
		<thead><tr>${headersHtml}</tr></thead>
		<tbody>${rowsHtml}</tbody>
	</table>
</body>
</html>`
}

/**
 * Renderiza el reporte en un iframe oculto e invoca el diálogo de impresión / guardar como PDF.
 */
export function printTableReport<T>(options: PrintTableReportOptions<T>): void {
	if (options.rows.length === 0 || options.columns.length === 0) return

	const html = buildPrintableReportHtml(options)
	const iframe = document.createElement('iframe')
	iframe.setAttribute('aria-hidden', 'true')
	iframe.style.position = 'fixed'
	iframe.style.right = '0'
	iframe.style.bottom = '0'
	iframe.style.width = '0'
	iframe.style.height = '0'
	iframe.style.border = '0'

	document.body.appendChild(iframe)

	const doc = iframe.contentWindow?.document
	if (!doc || !iframe.contentWindow) {
		document.body.removeChild(iframe)
		return
	}

	doc.open()
	doc.write(html)
	doc.close()

	const cleanup = () => {
		if (iframe.parentNode) {
			iframe.parentNode.removeChild(iframe)
		}
	}

	iframe.contentWindow.focus()
	iframe.contentWindow.print()
	setTimeout(cleanup, 1000)
}

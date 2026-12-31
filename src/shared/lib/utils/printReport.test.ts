// @vitest-environment jsdom
import { describe, expect, it } from 'vitest'
import { buildPrintableReportHtml } from './printReport'

describe('printReport', () => {
	it('construye HTML imprimible escapando caracteres peligrosos e incluyendo KPIs', () => {
		const html = buildPrintableReportHtml({
			title: 'Auditoría <script>alert(1)</script>',
			subtitle: 'Muestra de 10 equipos',
			summaryCards: [{ label: 'Total', value: 1 }],
			rows: [{ name: 'PC-"01"', status: 'En Uso' }],
			columns: [
				{ header: 'Equipo', getValue: r => r.name },
				{ header: 'Estatus', getValue: r => r.status }
			]
		})

		expect(html).toContain('Auditoría &lt;script&gt;alert(1)&lt;/script&gt;')
		expect(html).not.toContain('<script>alert(1)</script>')
		expect(html).toContain('PC-&quot;01&quot;')
		expect(html).toContain('Muestra de 10 equipos')
		expect(html).toContain('Total')
		expect(html).toContain('Registros: 1')
	})
})

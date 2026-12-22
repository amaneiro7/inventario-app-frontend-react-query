import { describe, expect, it } from 'vitest'
import { parseSnapshotFromTexts } from '../api/ticketDataSource'
import { buildTicketsCsv, filterTickets, summarizeTickets } from './ticketFilters'
import {
	buildLookupMap,
	normalizeTicket,
	parseSharePointJsonText,
	parseSharePointPayload,
	stripHtmlToText
} from './ticketMapper'

describe('ticketMapper & ticketFilters', () => {
	it('extrae resultados desde payloads OData de SharePoint o arreglos planos', () => {
		expect(parseSharePointPayload({ d: { results: [{ Id: 1 }] } })).toEqual([{ Id: 1 }])
		expect(parseSharePointPayload([{ Id: 2 }])).toEqual([{ Id: 2 }])
		expect(() => parseSharePointPayload({ invalid: true })).toThrow()
	})

	it('normaliza tickets resolviendo usuarios, grupos, HTML y vencimiento SLA', () => {
		const usersMap = buildLookupMap([{ Id: 1422, Title: 'Andrés Maneiro' }])
		const groupsMap = buildLookupMap([{ Id: 3576, Title: 'Soporte' }])

		const openOverdue = normalizeTicket(
			{
				Id: 100,
				Title: 'jdoe',
				Nombre: 'Juan Doe',
				UsuarioId: 1422,
				AsignadoId: 1422,
				GroupsDepId: 3576,
				Prioridad: 'Alta',
				Status: 'En Proceso',
				Fecha: '2026-12-01T10:00:00Z',
				Fecha_x0020_Limite: '2026-12-02T10:00:00Z',
				FechaCulminacion: null,
				descripcion: '<p>Falla de <strong>red</strong> &amp; acceso</p>',
				Comentarios: '<div>En revisión</div>'
			},
			{ usersMap, groupsMap, now: new Date('2026-12-10T10:00:00Z') }
		)

		expect(openOverdue.createdByName).toBe('Andrés Maneiro')
		expect(openOverdue.assignedToName).toBe('Andrés Maneiro')
		expect(openOverdue.groupName).toBe('Soporte')
		expect(openOverdue.isClosed).toBe(false)
		expect(openOverdue.isOverdue).toBe(true)
		expect(openOverdue.description).toBe('Falla de red & acceso')
		expect(openOverdue.comments).toBe('En revisión')
	})

	it('limpia HTML de forma segura y parsea snapshots combinados JSON', () => {
		expect(stripHtmlToText('<div>Línea 1<br/>Línea 2&nbsp;ok</div>')).toBe('Línea 1\nLínea 2 ok')

		const result = parseSnapshotFromTexts({
			itemsFileName: 'Items.json',
			itemsText: JSON.stringify({
				d: {
					results: [
						{
							Id: 10,
							Title: 'user1',
							Nombre: 'Ana',
							Status: 'Finalizado',
							Prioridad: 'Normal',
							GroupsDepId: 3567,
							AsignadoId: 5
						},
						{
							Id: 11,
							Title: 'user2',
							Nombre: '=FORMULA()',
							Status: 'Pendiente',
							Prioridad: 'Urgente',
							GroupsDepId: 3576,
							Fecha_x0020_Limite: '2026-01-01T00:00:00Z'
						}
					]
				}
			}),
			usersText: JSON.stringify({ d: { results: [{ Id: 5, Title: 'Carlos Técnico' }] } }),
			groupsText: JSON.stringify({ d: { results: [{ Id: 3567, Title: 'Control de Casos' }] } })
		})

		expect(result.meta.rawCount).toBe(2)
		expect(result.tickets[0]?.id).toBe(11) // ordenado descendente
		expect(result.tickets[1]?.assignedToName).toBe('Carlos Técnico')

		const summary = summarizeTickets(result.tickets)
		expect(summary).toEqual({
			total: 2,
			open: 1,
			closed: 1,
			overdue: 1,
			highPriority: 1
		})

		const filtered = filterTickets(result.tickets, {
			search: '',
			status: 'Pendiente',
			priority: 'all',
			groupName: 'all',
			onlyOverdue: true
		})
		expect(filtered).toHaveLength(1)

		const csv = buildTicketsCsv(filtered)
		expect(csv.startsWith('\uFEFF')).toBe(true)
		expect(csv).toContain(",'=FORMULA(),")
	})

	it('soporta BOM UTF-8 y recupera snapshots SharePoint truncados al final con advertencia', () => {
		const truncated = `\uFEFF{"d":{"results":[{"Id":500,"Title":"wparedes","Nombre":"Walkaren","Status":"Finalizado"},{"Id":501,"GetDlpPolicyTip":{"__defer`

		const parsed = parseSharePointJsonText<{ Id: number }>(truncated)
		expect(parsed.wasTruncated).toBe(true)
		expect(parsed.items).toHaveLength(1)
		expect(parsed.items[0]?.Id).toBe(500)

		const snapshot = parseSnapshotFromTexts({
			itemsFileName: 'Items.json',
			itemsText: truncated
		})
		expect(snapshot.tickets).toHaveLength(1)
		expect(snapshot.meta.warning).toContain('truncado al final')
	})
})

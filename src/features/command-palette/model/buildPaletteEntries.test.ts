import { describe, expect, it } from 'vitest'
import { type DeviceDto } from '@/entities/devices/devices/domain/dto/Device.dto'
import { type EmployeeDto } from '@/entities/employee/employee/domain/dto/Employee.dto'
import { TicketStatusEnum } from '@/entities/ticket/domain/ticket.enums'
import { type TicketDto } from '@/entities/ticket/domain/ticket.types'
import { type SavedFilterView } from '@/features/saved-filters/model/savedFiltersStorage'
import { type CommandNavigationItem } from './commandCatalog'
import { buildPaletteEntries, groupPaletteEntries } from './buildPaletteEntries'

const SAMPLE_COMMANDS: CommandNavigationItem[] = [
	{
		id: 'home',
		title: 'Inicio',
		path: '/',
		desc: 'Panel principal',
		category: 'General',
		keywords: ['home']
	},
	{
		id: 'computers',
		title: 'Computadores',
		path: '/list/computer',
		desc: 'Listado de equipos',
		category: 'Inventario',
		keywords: ['pc', 'laptop']
	},
	{
		id: 'software',
		title: 'Software',
		path: '/software',
		desc: 'Catálogo de licencias',
		category: 'Inventario',
		keywords: ['programas']
	}
]

const SAMPLE_VIEWS: SavedFilterView[] = Array.from({ length: 5 }, (_, index) => ({
	id: `view-${index}`,
	scope: 'computer',
	routePath: '/list/computer',
	name: `Vista ${index}`,
	filters: { statusId: String(index) },
	createdAt: '2026-01-01T00:00:00.000Z'
}))

describe('buildPaletteEntries', () => {
	it('returns recent routes, up to 4 saved views, and remaining routes when query is empty', () => {
		const entries = buildPaletteEntries({
			trimmedQuery: '',
			allCommands: SAMPLE_COMMANDS,
			recentPaths: ['/list/computer'],
			savedViews: SAMPLE_VIEWS,
			isLiveSearchReady: false,
			canSearchDevices: true,
			canSearchEmployees: true,
			theme: 'light'
		})

		expect(entries.filter(item => item.group === 'recent').map(item => item.key)).toEqual([
			'recent-computers'
		])
		expect(entries.filter(item => item.group === 'savedView')).toHaveLength(4)
		expect(entries.filter(item => item.group === 'route').map(item => item.key)).toEqual([
			'route-home',
			'route-software'
		])
	})

	it('includes matching theme commands with Activo badge when matching current theme', () => {
		const entries = buildPaletteEntries({
			trimmedQuery: 'oscuro',
			allCommands: SAMPLE_COMMANDS,
			recentPaths: [],
			savedViews: [],
			isLiveSearchReady: false,
			canSearchDevices: false,
			canSearchEmployees: false,
			theme: 'dark'
		})

		expect(entries).toHaveLength(1)
		expect(entries[0]).toMatchObject({
			key: 'theme-dark',
			group: 'theme',
			badge: 'Activo',
			preference: 'dark'
		})
	})

	it('builds device and employee entries when live search is ready and permitted', () => {
		const devices = [
			{
				id: 'dev-1',
				serial: 'SN-100',
				category: { name: 'Laptop' },
				brand: { name: 'Dell' },
				model: { name: 'Latitude' },
				location: { name: 'Sede Principal' },
				employee: { userName: 'jperez' },
				status: { name: 'En uso' }
			}
		] as unknown as DeviceDto[]

		const employees = [
			{
				id: 'emp-1',
				name: 'Juan',
				lastName: 'Pérez',
				userName: 'jperez',
				cargo: { name: 'Analista' },
				location: { name: 'Sede Principal' },
				unidad: { name: 'TI' }
			}
		] as unknown as EmployeeDto[]

		const entries = buildPaletteEntries({
			trimmedQuery: 'jperez',
			allCommands: SAMPLE_COMMANDS,
			recentPaths: [],
			savedViews: [],
			isLiveSearchReady: true,
			canSearchDevices: true,
			canSearchEmployees: true,
			devices,
			employees,
			theme: 'system'
		})

		expect(entries.find(item => item.group === 'device')).toMatchObject({
			key: 'device-dev-1',
			title: 'Laptop · Serial: SN-100',
			subtitle: 'Dell Latitude · Sede Principal · Usuario: jperez',
			badge: 'En uso',
			path: '/form/device/edit/dev-1'
		})

		expect(entries.find(item => item.group === 'employee')).toMatchObject({
			key: 'employee-emp-1',
			title: 'Juan Pérez',
			subtitle: '@jperez · Analista · Sede Principal',
			badge: 'TI',
			path: '/form/employee/edit/emp-1'
		})
	})

	it('incluye acciones rápidas y resultados de tickets cuando están habilitados', () => {
		const tickets = [
			{
				id: 'tk-42',
				code: 'TK-042',
				title: 'Sin acceso a VPN',
				status: TicketStatusEnum.OPEN,
				area: { id: 'a1', name: 'Infraestructura' },
				category: { id: 'c1', name: 'Redes' },
				requester: { id: 'u1', userName: 'mgarcia' }
			}
		] as unknown as TicketDto[]

		const entries = buildPaletteEntries({
			trimmedQuery: 'nuevo',
			allCommands: SAMPLE_COMMANDS,
			recentPaths: [],
			savedViews: [],
			isLiveSearchReady: true,
			canSearchDevices: false,
			canSearchEmployees: false,
			canSearchTickets: true,
			canCreateTicket: true,
			canCreateTodo: true,
			tickets,
			theme: 'light'
		})

		expect(entries.filter(item => item.group === 'quickAction').map(item => item.path)).toEqual([
			'/tickets?action=new',
			'/todos?action=new'
		])
		expect(entries.find(item => item.group === 'ticket')).toMatchObject({
			key: 'ticket-tk-42',
			title: 'TK-042 · Sin acceso a VPN',
			subtitle: 'Infraestructura · Redes · mgarcia',
			path: '/tickets?ticket=tk-42'
		})
	})
})

describe('groupPaletteEntries', () => {
	it('groups consecutive entries while preserving global item indices', () => {
		const entries = buildPaletteEntries({
			trimmedQuery: '',
			allCommands: SAMPLE_COMMANDS,
			recentPaths: ['/'],
			savedViews: SAMPLE_VIEWS.slice(0, 2),
			isLiveSearchReady: false,
			canSearchDevices: false,
			canSearchEmployees: false,
			theme: 'light'
		})

		const grouped = groupPaletteEntries(entries)

		expect(grouped.map(section => section.group)).toEqual(['recent', 'savedView', 'route'])
		expect(grouped[0].items.map(item => item.index)).toEqual([0])
		expect(grouped[1].items.map(item => item.index)).toEqual([1, 2])
		expect(grouped[2].items.map(item => item.index)).toEqual([3, 4])
	})
})

import { type DeviceDto } from '@/entities/devices/devices/domain/dto/Device.dto'
import { type EmployeeDto } from '@/entities/employee/employee/domain/dto/Employee.dto'
import { TICKET_STATUS_LABELS } from '@/entities/ticket/domain/ticket.enums'
import { type TicketDto } from '@/entities/ticket/domain/ticket.types'
import {
	buildSavedViewUrl,
	type SavedFilterView
} from '@/features/saved-filters/model/savedFiltersStorage'
import { type ThemePreference } from '@/shared/lib/theme/themeUtils'
import {
	type CommandNavigationItem,
	filterNavigationCommands,
	normalizeSearchText
} from './commandCatalog'

export type PaletteEntry =
	| {
			key: string
			group: 'recent' | 'route'
			title: string
			subtitle: string
			badge: string
			path: string
			trackRecent: true
	  }
	| {
			key: string
			group: 'savedView'
			title: string
			subtitle: string
			badge: string
			path: string
			trackRecent: false
	  }
	| {
			key: string
			group: 'device'
			title: string
			subtitle: string
			badge: string
			path: string
			trackRecent: false
	  }
	| {
			key: string
			group: 'employee'
			title: string
			subtitle: string
			badge: string
			path: string
			trackRecent: false
	  }
	| {
			key: string
			group: 'quickAction'
			title: string
			subtitle: string
			badge: string
			path: string
			trackRecent: false
	  }
	| {
			key: string
			group: 'ticket'
			title: string
			subtitle: string
			badge: string
			path: string
			trackRecent: false
	  }
	| {
			key: string
			group: 'theme'
			title: string
			subtitle: string
			badge: string
			preference: ThemePreference
	  }

export const SECTION_LABELS: Record<PaletteEntry['group'], string> = {
	recent: 'Recientes',
	savedView: 'Vistas Guardadas',
	quickAction: 'Acciones Rápidas',
	route: 'Rutas y Módulos',
	ticket: 'Tickets (Mesa de Ayuda)',
	device: 'Dispositivos (por serial)',
	employee: 'Empleados y Usuarios',
	theme: 'Apariencia y Tema'
}

export const QUICK_ACTION_DEFINITIONS: ReadonlyArray<{
	id: 'new-ticket' | 'new-todo'
	title: string
	subtitle: string
	path: string
	keywords: string
}> = [
	{
		id: 'new-ticket',
		title: 'Nuevo Ticket de Soporte',
		subtitle: 'Crear una nueva solicitud o incidente',
		path: '/tickets?action=new',
		keywords: 'nuevo nueva crear ticket solicitud incidente mesa ayuda'
	},
	{
		id: 'new-todo',
		title: 'Nueva Tarea (To-Do)',
		subtitle: 'Registrar una nueva tarea pendiente',
		path: '/todos?action=new',
		keywords: 'nuevo nueva crear tarea todo pendiente'
	}
]

export const THEME_COMMAND_DEFINITIONS: ReadonlyArray<{
	preference: ThemePreference
	title: string
	subtitle: string
	keywords: string
}> = [
	{
		preference: 'dark',
		title: 'Activar modo oscuro',
		subtitle: 'Cambiar la interfaz a tema oscuro',
		keywords: 'oscuro dark tema modo apariencia noche'
	},
	{
		preference: 'light',
		title: 'Activar modo claro',
		subtitle: 'Cambiar la interfaz a tema claro',
		keywords: 'claro light tema modo apariencia dia'
	},
	{
		preference: 'system',
		title: 'Usar tema del sistema',
		subtitle: 'Sincronizar automáticamente con tu sistema operativo',
		keywords: 'sistema system auto tema modo apariencia'
	}
]

export interface BuildPaletteEntriesInput {
	trimmedQuery: string
	allCommands: CommandNavigationItem[]
	recentPaths: string[]
	savedViews: SavedFilterView[]
	isLiveSearchReady: boolean
	canSearchDevices: boolean
	canSearchEmployees: boolean
	canSearchTickets?: boolean
	canCreateTicket?: boolean
	canCreateTodo?: boolean
	devices?: DeviceDto[]
	employees?: EmployeeDto[]
	tickets?: TicketDto[]
	theme: ThemePreference
}

export interface PaletteSectionGroup {
	group: PaletteEntry['group']
	items: Array<{ entry: PaletteEntry; index: number }>
}

export function buildPaletteEntries({
	trimmedQuery,
	allCommands,
	recentPaths,
	savedViews,
	isLiveSearchReady,
	canSearchDevices,
	canSearchEmployees,
	canSearchTickets = false,
	canCreateTicket = false,
	canCreateTodo = false,
	devices,
	employees,
	tickets,
	theme
}: BuildPaletteEntriesInput): PaletteEntry[] {
	const result: PaletteEntry[] = []

	if (!trimmedQuery) {
		const commandByPath = new Map(allCommands.map(cmd => [cmd.path, cmd]))
		const recentSet = new Set<string>()

		for (const path of recentPaths) {
			const matched = commandByPath.get(path)
			if (!matched) continue
			recentSet.add(matched.path)
			result.push({
				key: `recent-${matched.id}`,
				group: 'recent',
				title: matched.title,
				subtitle: matched.desc,
				badge: matched.category,
				path: matched.path,
				trackRecent: true
			})
		}

		for (const view of savedViews.slice(0, 4)) {
			result.push({
				key: `saved-view-${view.id}`,
				group: 'savedView',
				title: view.name,
				subtitle: `Vista guardada en ${view.routePath}`,
				badge: `${Object.keys(view.filters).length} filtro(s)`,
				path: buildSavedViewUrl(view.routePath, view.filters),
				trackRecent: false
			})
		}

		for (const cmd of allCommands.filter(item => !recentSet.has(item.path)).slice(0, 12)) {
			result.push({
				key: `route-${cmd.id}`,
				group: 'route',
				title: cmd.title,
				subtitle: cmd.desc,
				badge: cmd.category,
				path: cmd.path,
				trackRecent: true
			})
		}

		return result
	}

	const normalizedSearch = normalizeSearchText(trimmedQuery)
	for (const view of savedViews) {
		const viewText = normalizeSearchText(`${view.name} ${view.scope} ${view.routePath}`)
		if (viewText.includes(normalizedSearch)) {
			result.push({
				key: `saved-view-${view.id}`,
				group: 'savedView',
				title: view.name,
				subtitle: `Vista guardada en ${view.routePath}`,
				badge: `${Object.keys(view.filters).length} filtro(s)`,
				path: buildSavedViewUrl(view.routePath, view.filters),
				trackRecent: false
			})
		}
	}

	for (const action of QUICK_ACTION_DEFINITIONS) {
		if (action.id === 'new-ticket' && !canCreateTicket) continue
		if (action.id === 'new-todo' && !canCreateTodo) continue
		const actionText = normalizeSearchText(
			`${action.title} ${action.subtitle} ${action.keywords}`
		)
		if (actionText.includes(normalizedSearch)) {
			result.push({
				key: `quick-action-${action.id}`,
				group: 'quickAction',
				title: action.title,
				subtitle: action.subtitle,
				badge: 'Acción',
				path: action.path,
				trackRecent: false
			})
		}
	}

	const matchedRoutes = filterNavigationCommands(allCommands, trimmedQuery).slice(0, 8)
	for (const cmd of matchedRoutes) {
		result.push({
			key: `route-${cmd.id}`,
			group: 'route',
			title: cmd.title,
			subtitle: cmd.desc,
			badge: cmd.category,
			path: cmd.path,
			trackRecent: true
		})
	}

	if (isLiveSearchReady && canSearchTickets) {
		for (const ticket of tickets ?? []) {
			const subtitleParts = [
				ticket.area?.name,
				ticket.category?.name,
				ticket.requester?.userName
			].filter(Boolean)

			result.push({
				key: `ticket-${ticket.id}`,
				group: 'ticket',
				title: `${ticket.code} · ${ticket.title}`,
				subtitle: subtitleParts.join(' · ') || 'Abrir ticket',
				badge: TICKET_STATUS_LABELS[ticket.status] ?? ticket.status,
				path: `/tickets?ticket=${ticket.id}`,
				trackRecent: false
			})
		}
	}

	if (isLiveSearchReady && canSearchDevices) {
		for (const device of devices ?? []) {
			const brandModel = [device.brand?.name, device.model?.name].filter(Boolean).join(' ')
			const serialLabel = device.serial ? `Serial: ${device.serial}` : 'Sin serial'
			const subtitleParts = [
				brandModel,
				device.location?.name,
				device.employee?.userName ? `Usuario: ${device.employee.userName}` : undefined
			].filter(Boolean)

			result.push({
				key: `device-${device.id}`,
				group: 'device',
				title: `${device.category?.name ?? 'Equipo'} · ${serialLabel}`,
				subtitle: subtitleParts.join(' · ') || 'Ver o editar dispositivo',
				badge: device.status?.name ?? 'Equipo',
				path: `/form/device/edit/${device.id}`,
				trackRecent: false
			})
		}
	}

	if (isLiveSearchReady && canSearchEmployees) {
		for (const employee of employees ?? []) {
			const fullName =
				[employee.name, employee.lastName].filter(Boolean).join(' ') || employee.userName
			const subtitleParts = [
				employee.userName ? `@${employee.userName}` : undefined,
				employee.cargo?.name,
				employee.location?.name
			].filter(Boolean)

			result.push({
				key: `employee-${employee.id}`,
				group: 'employee',
				title: fullName,
				subtitle: subtitleParts.join(' · ') || 'Ver o editar empleado',
				badge: employee.unidad?.name ?? 'Usuario',
				path: `/form/employee/edit/${employee.id}`,
				trackRecent: false
			})
		}
	}

	const normalizedQuery = trimmedQuery.toLowerCase()
	for (const item of THEME_COMMAND_DEFINITIONS) {
		const searchText = `${item.title} ${item.subtitle} ${item.keywords}`.toLowerCase()
		if (searchText.includes(normalizedQuery)) {
			result.push({
				key: `theme-${item.preference}`,
				group: 'theme',
				title: item.title,
				subtitle: item.subtitle,
				badge: theme === item.preference ? 'Activo' : 'Tema',
				preference: item.preference
			})
		}
	}

	return result
}

export function groupPaletteEntries(entries: PaletteEntry[]): PaletteSectionGroup[] {
	const groups: PaletteSectionGroup[] = []
	let currentGroup: PaletteEntry['group'] | null = null

	entries.forEach((entry, index) => {
		if (entry.group !== currentGroup) {
			currentGroup = entry.group
			groups.push({ group: entry.group, items: [] })
		}
		groups[groups.length - 1].items.push({ entry, index })
	})

	return groups
}

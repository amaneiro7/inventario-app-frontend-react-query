import {
	canAccessNavItem,
	navigationByCategory,
	SUPPORT_FORMATS_PERMISSIONS
} from '@/app/providers/routes/navigation'
import { PERMISSIONS, type Permission } from '@/shared/config/permissions'

export interface CommandNavigationItem {
	id: string
	title: string
	path: string
	desc: string
	category: string
	permission?: Permission
	anyOfPermissions?: readonly Permission[]
	keywords: string[]
}

const RECENT_ROUTES_STORAGE_KEY = 'command-palette-recent-routes'
const MAX_RECENT_ROUTES = 4

const CORE_UTILITY_COMMANDS: CommandNavigationItem[] = [
	{
		id: 'core-home',
		title: 'Inicio',
		path: '/',
		desc: 'Panel principal y resumen del inventario.',
		category: 'General',
		keywords: ['home', 'inicio', 'resumen', 'principal']
	},
	{
		id: 'core-support-formats',
		title: 'Formatos de soporte',
		path: '/support-formats',
		desc: 'Generar Control de Instalación, Traslado de Activos y Análisis de Capacidad.',
		category: 'Soporte y Ayudas',
		anyOfPermissions: SUPPORT_FORMATS_PERMISSIONS,
		keywords: [
			'formatos',
			'instalacion',
			'traslado',
			'salida',
			'capacidad',
			'pdf',
			'planilla',
			'bnc'
		]
	},
	{
		id: 'core-signature',
		title: 'Generador de firma corporativa',
		path: '/employee-signature',
		desc: 'Generar o descargar la firma institucional de correo.',
		category: 'Soporte y Ayudas',
		keywords: ['firma', 'signature', 'correo', 'email', 'plantilla']
	},
	{
		id: 'core-payment-schedules',
		title: 'Calendarios de pagos',
		path: '/payment-schedules',
		desc: 'Consultar días bancarios, feriados y fechas de pago.',
		category: 'Soporte y Ayudas',
		keywords: ['calendario', 'pagos', 'feriados', 'bancarios']
	},
	{
		id: 'core-profile',
		title: 'Mi Perfil',
		path: '/profile',
		desc: 'Información de cuenta y cambio de contraseña.',
		category: 'Cuenta',
		keywords: ['perfil', 'cuenta', 'clave', 'password', 'contraseña']
	},
	{
		id: 'core-users',
		title: 'Gestión de Usuarios',
		path: '/user-management',
		desc: 'Administrar cuentas de acceso, roles y bloqueos.',
		category: 'Sistema',
		permission: PERMISSIONS.USERS.READ_LIST,
		keywords: ['usuarios', 'cuentas', 'roles', 'bloqueo', 'clave']
	},
	{
		id: 'core-settings',
		title: 'Configuración',
		path: '/settings',
		desc: 'Parámetros globales del sistema.',
		category: 'Sistema',
		permission: PERMISSIONS.SETTINGS.UPDATE,
		keywords: ['ajustes', 'parametros', 'settings', 'dominios']
	}
]

const KEYWORDS_BY_PATH: Record<string, string[]> = {
	'/dashboard/computer': ['pc', 'laptop', 'equipos', 'metricas'],
	'/dashboard/evaluationhardware': ['evaluacion', 'migracion', 'windows', 'cpu', 'ram'],
	'/list/computer': ['pc', 'laptop', 'estaciones', 'inventario'],
	'/list/monitor': ['pantallas', 'monitores'],
	'/list/printer': ['impresoras', 'laser', 'tinta'],
	'/list/finantialprinter': ['impresoras', 'financieras', 'libreta'],
	'/list/parts': ['partes', 'piezas', 'perifericos', 'mouse', 'teclado'],
	'/list/shipment': ['envios', 'traslados', 'guias'],
	'/form/shipment/add': ['envio', 'traslado', 'nuevo envio', 'despacho'],
	'/list/usuarios?isStillWorking=true': ['empleados', 'personal', 'trabajadores'],
	'/form/device/add': ['nuevo equipo', 'registrar hardware', 'dispositivo'],
	'/form/employee/add': ['nuevo usuario', 'registrar empleado', 'personal'],
	'/software': ['software', 'licencias', 'programas', 'aplicaciones', 'asignaciones'],
	'/knowledge-base': ['manuales', 'errores conocidos', 'kedb', 'pdf', 'guias', 'soporte'],
	'/explorer/locations': ['arbol', 'ubicaciones', 'sedes', 'system center', 'hostname', 'equipos'],
	'/organization': ['organigrama', 'unidades', 'gerencias', 'directiva', 'cargos', 'estructura'],
	'/todos': ['todo', 'tareas', 'pendientes', 'checklist', 'lotes', 'bulk', 'excel']
}

export function normalizeSearchText(value: string): string {
	return value
		.normalize('NFD')
		.replace(/[\u0300-\u036f]/g, '')
		.toLowerCase()
		.trim()
}

export function buildNavigationCommands(
	hasPermission: (permission?: Permission) => boolean,
	allowedCategoryIds?: readonly string[] | null
): CommandNavigationItem[] {
	const seenPaths = new Set<string>()
	const result: CommandNavigationItem[] = []

	const addCandidate = (item: CommandNavigationItem) => {
		if (!canAccessNavItem(item, hasPermission, allowedCategoryIds)) {
			return
		}
		if (seenPaths.has(item.path)) {
			return
		}
		seenPaths.add(item.path)
		result.push(item)
	}

	for (const coreItem of CORE_UTILITY_COMMANDS) {
		addCandidate(coreItem)
	}

	for (const group of navigationByCategory) {
		for (const nav of group.navs) {
			addCandidate({
				id: `nav-${nav.path}`,
				title: nav.title,
				path: nav.path,
				desc: nav.desc,
				category: group.label,
				permission: nav.permission,
				anyOfPermissions: nav.anyOfPermissions,
				keywords: KEYWORDS_BY_PATH[nav.path] ?? []
			})
		}
	}

	return result
}

const scoreTokenMatch = (item: CommandNavigationItem, token: string): number => {
	const normTitle = normalizeSearchText(item.title)
	const normDesc = normalizeSearchText(item.desc)
	const normCategory = normalizeSearchText(item.category)
	const normPath = normalizeSearchText(item.path)
	const normKeywords = item.keywords.map(normalizeSearchText)

	let score = 0

	if (normTitle === token) {
		score += 100
	} else if (normTitle.startsWith(token)) {
		score += 70
	} else if (normTitle.split(/\s+/).some(word => word.startsWith(token))) {
		score += 55
	} else if (normTitle.includes(token)) {
		score += 40
	}

	if (normKeywords.some(kw => kw === token || kw.startsWith(token))) {
		score += 35
	} else if (normKeywords.some(kw => kw.includes(token))) {
		score += 22
	}

	if (normCategory.includes(token)) {
		score += 14
	}
	if (normDesc.includes(token)) {
		score += 10
	}
	if (normPath.includes(token)) {
		score += 8
	}

	return score
}

export function filterNavigationCommands(
	commands: readonly CommandNavigationItem[],
	rawQuery: string
): CommandNavigationItem[] {
	const normalized = normalizeSearchText(rawQuery)
	if (!normalized) {
		return [...commands]
	}

	const tokens = normalized.split(/\s+/).filter(Boolean)

	const scored: Array<{ item: CommandNavigationItem; score: number; index: number }> = []
	for (let index = 0; index < commands.length; index++) {
		const item = commands[index]
		let totalScore = 0
		let allMatch = true

		for (const token of tokens) {
			const tokenScore = scoreTokenMatch(item, token)
			if (tokenScore === 0) {
				allMatch = false
				break
			}
			totalScore += tokenScore
		}

		if (allMatch) {
			scored.push({ item, score: totalScore, index })
		}
	}

	scored.sort((a, b) => b.score - a.score || a.index - b.index)
	return scored.map(entry => entry.item)
}

export function readRecentPaths(): string[] {
	try {
		if (typeof localStorage === 'undefined') return []
		const raw = localStorage.getItem(RECENT_ROUTES_STORAGE_KEY)
		if (!raw) return []
		const parsed: unknown = JSON.parse(raw)
		if (!Array.isArray(parsed)) return []
		return parsed.filter((value): value is string => typeof value === 'string')
	} catch {
		return []
	}
}

export function pushRecentPath(path: string): void {
	try {
		if (typeof localStorage === 'undefined') return
		const current = readRecentPaths().filter(item => item !== path)
		const next = [path, ...current].slice(0, MAX_RECENT_ROUTES)
		localStorage.setItem(RECENT_ROUTES_STORAGE_KEY, JSON.stringify(next))
	} catch {
		// Ignorar errores de almacenamiento local
	}
}

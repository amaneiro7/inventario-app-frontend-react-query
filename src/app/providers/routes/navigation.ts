import { PERMISSIONS, type Permission } from '@/shared/config/permissions'
import { FEATURE_FLAGS } from '@/shared/config/featureFlags'
import { isDeviceListRouteAllowed } from '@/features/auth/lib/allowedCategories'
import { type IconName } from '@/shared/ui/icon/Icon'

interface Navigation {
	label: string
	navs: Navs[]
}

interface Navs {
	title: string
	path: string
	desc: string
	permission?: Permission
	anyOfPermissions?: readonly Permission[]
	icon?: IconName
	exactMatch?: boolean
}

export const SUPPORT_FORMATS_PERMISSIONS = [
	PERMISSIONS.DEVICES.READ_LIST,
	PERMISSIONS.EMPLOYEES.READ_LIST,
	PERMISSIONS.SHIPMENTS.READ_LIST
] as const

export const SYSTEM_CATALOGS_PERMISSIONS = [
	PERMISSIONS.BRANDS.READ_LIST,
	PERMISSIONS.PROCESSORS.READ_LIST,
	PERMISSIONS.OPERATING_SYSTEM.READ_LIST,
	PERMISSIONS.CARGOS.READ_LIST,
	PERMISSIONS.UNIDADES.READ_LIST,
	PERMISSIONS.CITIES.READ_LIST,
	PERMISSIONS.SITES.READ_LIST,
	PERMISSIONS.ISP_LINKS.READ_LIST
] as const

export const FORM_DIRECTORY_PERMISSIONS = [
	PERMISSIONS.DEVICES.CREATE,
	PERMISSIONS.MIGRATION_RULES.CREATE,
	PERMISSIONS.SHIPMENTS.CREATE,
	PERMISSIONS.MODELS.CREATE,
	PERMISSIONS.BRANDS.CREATE,
	PERMISSIONS.PROCESSORS.CREATE,
	PERMISSIONS.OPERATING_SYSTEM.CREATE,
	PERMISSIONS.SOFTWARE_PROFILES.CREATE,
	PERMISSIONS.MANUALS.CREATE,
	PERMISSIONS.KNOWN_ERRORS.CREATE,
	PERMISSIONS.EMPLOYEES.CREATE,
	PERMISSIONS.LOCATIONS.CREATE,
	PERMISSIONS.UNIDADES.CREATE,
	PERMISSIONS.CARGOS.CREATE,
	PERMISSIONS.SITES.CREATE,
	PERMISSIONS.CITIES.CREATE,
	PERMISSIONS.ISP_LINKS.CREATE,
	PERMISSIONS.REGIONS.READ,
	PERMISSIONS.ACCESS_POLICIES.CREATE,
	PERMISSIONS.PERMISSIONS.CREATE,
	PERMISSIONS.PERMISSION_GROUPS.CREATE,
	PERMISSIONS.ADMIN.CLEAR_CACHE
] as const

export const canAccessNavItem = (
	item: Pick<Navs, 'permission' | 'anyOfPermissions'> & { path?: string },
	hasPermission: (permission?: Permission) => boolean,
	allowedCategoryIds?: readonly string[] | null
): boolean => {
	if (item.path && !isDeviceListRouteAllowed(item.path, allowedCategoryIds)) {
		return false
	}
	if (item.anyOfPermissions && item.anyOfPermissions.length > 0) {
		return item.anyOfPermissions.some(permission => hasPermission(permission))
	}
	return !item.permission || hasPermission(item.permission)
}

export interface GlpiNavigationGroup {
	id: string
	label: string
	icon: IconName
	navs: Navs[]
}

// Helper para no repetir objetos de navegación
const ITEMS = {
	// Dashboards & Monitoreo
	DASH_COMPUTER: {
		title: 'Dashboard de Equipos',
		path: '/dashboard/computer',
		desc: 'Métricas clave sobre los equipos de computación.',
		permission: PERMISSIONS.DASHBOARD.READ_COMPUTER_DASHBOARD,
		icon: 'laptop' as IconName
	},
	MON_LOCATION: {
		title: 'Monitoreo de Ubicaciones',
		path: '/monitoring/location',
		desc: 'Estado en tiempo real de la conectividad por ubicación.',
		permission: PERMISSIONS.LOCATIONS.READ_MONITORING_DASHBOARD,
		icon: 'mapPin' as IconName
	},
	MON_DEVICE: {
		title: 'Monitoreo de Dispositivos',
		path: '/monitoring/device',
		desc: 'Estado en tiempo real de todos los dispositivos.',
		permission: PERMISSIONS.DEVICES.READ_MONITORING_DASHBOARD,
		icon: 'monitorCheck' as IconName
	},
	MAP_AGENCY: {
		title: 'Mapa de Agencias',
		path: '/monitoring/agencymap',
		desc: 'Visualiza enlaces de agencias a nivel nacional.',
		permission: PERMISSIONS.LOCATIONS.READ_MONITORING_DASHBOARD,
		icon: 'map' as IconName
	},
	MAP_ADMIN: {
		title: 'Mapa de Torres',
		path: '/monitoring/administrativesitemap',
		desc: 'Estado de equipos en torres administrativas.',
		permission: PERMISSIONS.LOCATIONS.READ_MONITORING_DASHBOARD,
		icon: 'building2' as IconName
	},
	DASH_HARDWARE: {
		title: 'Evaluación de Hardware',
		path: '/dashboard/evaluationhardware',
		desc: 'Reglas de migración para actualización de dispositivos.',
		permission: PERMISSIONS.DASHBOARD.READ_HARDWARE_EVALUATION_DASHBOARD,
		icon: 'cpu' as IconName
	},
	DASH_SHIPMENTS: {
		title: 'Dashboard Logístico',
		path: '/dashboard/shipments',
		desc: 'Métricas de envíos, destinos y carga en tránsito.',
		permission: PERMISSIONS.SHIPMENTS.READ_LIST,
		icon: 'truck' as IconName
	},

	// Listas
	LIST_COMPUTER: {
		title: 'Equipos de Computación',
		path: '/list/computer',
		desc: 'Inventario completo de equipos.',
		permission: PERMISSIONS.DEVICES.READ_LIST,
		icon: 'computer' as IconName
	},
	LIST_MONITOR: {
		title: 'Monitores',
		path: '/list/monitor',
		desc: 'Inventario de monitores.',
		permission: PERMISSIONS.DEVICES.READ_LIST,
		icon: 'monitor' as IconName
	},
	LIST_PRINTER: {
		title: 'Impresoras',
		path: '/list/printer',
		desc: 'Inventario de impresoras.',
		permission: PERMISSIONS.DEVICES.READ_LIST,
		icon: 'printer' as IconName
	},
	LIST_FIN_PRINTER: {
		title: 'Impresoras Financieras',
		path: '/list/finantialprinter',
		desc: 'Impresoras financieras.',
		permission: PERMISSIONS.DEVICES.READ_LIST,
		icon: 'printer' as IconName
	},
	LIST_PARTS: {
		title: 'Partes y Piezas',
		path: '/list/parts',
		desc: 'Partes de repuesto.',
		permission: PERMISSIONS.DEVICES.READ_LIST,
		icon: 'hardDrive' as IconName
	},
	LIST_MIGRATION: {
		title: 'Reglas de Migración',
		path: '/list/migration-rules',
		desc: 'Gestión de reglas de migración.',
		permission: PERMISSIONS.MIGRATION_RULES.READ_LIST,
		icon: 'sliders' as IconName
	},
	LIST_MODEL: {
		title: 'Modelos',
		path: '/list/model',
		desc: 'Modelos organizados por marca.',
		permission: PERMISSIONS.MODELS.READ_LIST,
		icon: 'layers' as IconName
	},
	LIST_SHIPMENT: {
		title: 'Envíos',
		path: '/list/shipment',
		desc: 'Historial y estado de envíos.',
		permission: PERMISSIONS.SHIPMENTS.READ_LIST,
		icon: 'truck' as IconName
	},
	LIST_USERS: {
		title: 'Empleados y Usuarios',
		path: '/list/usuarios?isStillWorking=true',
		desc: 'Personal activo del sistema.',
		permission: PERMISSIONS.EMPLOYEES.READ_LIST,
		icon: 'users' as IconName
	},
	ORGANIZATION_CHART: {
		title: 'Organigrama Empresarial',
		path: '/organization',
		desc: 'Jerarquía de unidades, cargos y personal asignado.',
		permission: PERMISSIONS.UNIDADES.READ_LIST,
		icon: 'building2' as IconName
	},
	LIST_LOCATION: {
		title: 'Sitios y Ubicaciones',
		path: '/list/location',
		desc: 'Lista de ubicaciones físicas.',
		permission: PERMISSIONS.LOCATIONS.READ_LIST,
		icon: 'mapPin' as IconName
	},
	LOCATION_EXPLORER: {
		title: 'Explorador por Ubicaciones',
		path: '/explorer/locations',
		desc: 'Árbol jerárquico de sedes y equipos por hostname.',
		permission: PERMISSIONS.DEVICES.READ_LIST,
		icon: 'server' as IconName
	},
	LIST_HISTORY: {
		title: 'Historial de Cambios',
		path: '/list/history',
		desc: 'Registro detallado de cambios.',
		permission: PERMISSIONS.HISTORY.READ_LIST,
		icon: 'history' as IconName
	},
	LIST_ACCESS: {
		title: 'Control de Acceso',
		path: '/list/access-control',
		desc: 'Administra políticas de acceso.',
		permission: PERMISSIONS.ACCESS_POLICIES.READ_LIST,
		icon: 'shield' as IconName
	},
	LIST_CATALOGS: {
		title: 'Catálogos del Sistema',
		path: '/list/catalogs',
		desc: 'Listado de marcas, procesadores, cargos, unidades, ciudades, sitios e ISPs.',
		anyOfPermissions: SYSTEM_CATALOGS_PERMISSIONS,
		icon: 'layers' as IconName
	},
	INVENTORY_AUDIT: {
		title: 'Auditoría de Inventario',
		path: '/audit',
		desc: 'Detecta inconsistencias de estatus, asignaciones y seriales.',
		permission: PERMISSIONS.DEVICES.READ_LIST,
		icon: 'clipboardCheck' as IconName
	},
	DEVICE_IMPORT: {
		title: 'Importación Masiva',
		path: '/imports/devices',
		desc: 'Sincronización masiva de equipos desde Excel con resolución de alias.',
		anyOfPermissions: [PERMISSIONS.IMPORTS.PREVIEW, PERMISSIONS.IMPORTS.READ_ALIASES],
		icon: 'fileSpreadsheet' as IconName
	},
	SOFTWARE_HUB: {
		title: 'Software y Licencias',
		path: '/software',
		desc: 'Catálogo de aplicaciones, licencias corporativas y asignaciones.',
		anyOfPermissions: [
			PERMISSIONS.SOFTWARE.READ_LIST,
			PERMISSIONS.SOFTWARE_LICENSES.READ_LIST,
			PERMISSIONS.SOFTWARE_ASSIGNMENTS.READ_LIST,
			PERMISSIONS.SOFTWARE_PROFILES.READ_LIST
		],
		icon: 'layers' as IconName
	},
	KNOWLEDGE_BASE: {
		title: 'Base de Conocimiento',
		path: '/knowledge-base',
		desc: 'Manuales técnicos en Markdown/PDF y registro de errores conocidos.',
		anyOfPermissions: [PERMISSIONS.MANUALS.READ_LIST, PERMISSIONS.KNOWN_ERRORS.READ_LIST],
		icon: 'bookOpen' as IconName
	},
	TODOS: {
		title: 'Tareas y Pendientes',
		path: '/todos',
		desc: 'Gestión de tareas privadas, colas por unidad, checklist y lotes masivos.',
		permission: PERMISSIONS.TODOS.READ_LIST,
		icon: 'chipboardList' as IconName
	},

	// Formularios y utilidades
	ADD_DEVICE: {
		title: 'Registrar Dispositivo',
		path: '/form/device/add',
		desc: 'Registra nuevo hardware.',
		permission: PERMISSIONS.DEVICES.CREATE,
		icon: 'plusCircle' as IconName
	},
	ADD_MODEL: {
		title: 'Agregar Nuevo Modelo',
		path: '/form/model/add',
		desc: 'Crea categorías de hardware.',
		permission: PERMISSIONS.MODELS.CREATE,
		icon: 'plusCircle' as IconName
	},
	ADD_BRAND: {
		title: 'Agregar Nueva Marca',
		path: '/form/brand/add',
		desc: 'Introduce nueva marca.',
		permission: PERMISSIONS.BRANDS.CREATE,
		icon: 'plusCircle' as IconName
	},
	ADD_PROCESSOR: {
		title: 'Agregar Nuevo Procesador',
		path: '/form/processor/add',
		desc: 'Registra nuevos procesadores.',
		permission: PERMISSIONS.PROCESSORS.CREATE,
		icon: 'cpu' as IconName
	},
	ADD_OPERATING_SYSTEM: {
		title: 'Agregar Versión de S.O.',
		path: '/form/operating-system/add',
		desc: 'Registra versiones de sistemas operativos.',
		permission: PERMISSIONS.OPERATING_SYSTEM.CREATE,
		icon: 'settings' as IconName
	},
	ADD_SOFTWARE_PROFILE: {
		title: 'Nuevo Perfil de Software',
		path: '/form/software-profile/add',
		desc: 'Crea paquetes estándar de software por cargo o categoría.',
		permission: PERMISSIONS.SOFTWARE_PROFILES.CREATE,
		icon: 'package' as IconName
	},
	ADD_MANUAL: {
		title: 'Nuevo Manual Técnico',
		path: '/form/manual/add',
		desc: 'Publica guías técnicas en Markdown o PDF.',
		permission: PERMISSIONS.MANUALS.CREATE,
		icon: 'bookOpen' as IconName
	},
	ADD_KNOWN_ERROR: {
		title: 'Nuevo Error Conocido',
		path: '/form/known-error/add',
		desc: 'Documenta fallas recurrentes y su solución.',
		permission: PERMISSIONS.KNOWN_ERRORS.CREATE,
		icon: 'alertTriangle' as IconName
	},
	ADD_MIGRATION: {
		title: 'Agregar Regla de Migración',
		path: '/form/migration-rules/add',
		desc: 'Crea regla de migración.',
		permission: PERMISSIONS.MIGRATION_RULES.CREATE,
		icon: 'sliders' as IconName
	},
	ADD_SHIPMENT: {
		title: 'Crear Relación de Envío',
		path: '/form/shipment/add',
		desc: 'Genera guía de envío.',
		permission: PERMISSIONS.SHIPMENTS.CREATE,
		icon: 'package' as IconName
	},
	ADD_EMPLOYEE: {
		title: 'Registrar Empleado',
		path: '/form/employee/add',
		desc: 'Registra personal nuevo.',
		permission: PERMISSIONS.EMPLOYEES.CREATE,
		icon: 'userPlus' as IconName
	},
	ADD_UNIT: {
		title: 'Agregar Nueva Unidad',
		path: '/form/unidad/add',
		desc: 'Define unidades organizacionales.',
		permission: PERMISSIONS.UNIDADES.CREATE,
		icon: 'building' as IconName
	},
	ADD_CARGO: {
		title: 'Agregar Nuevo Cargo',
		path: '/form/cargo/add',
		desc: 'Define puestos de trabajo.',
		permission: PERMISSIONS.CARGOS.CREATE,
		icon: 'briefcase' as IconName
	},
	ADD_LOCATION: {
		title: 'Registrar Ubicación',
		path: '/form/location/add',
		desc: 'Registra sede física.',
		permission: PERMISSIONS.LOCATIONS.CREATE,
		icon: 'building2' as IconName
	},
	ADD_ISP: {
		title: 'Agregar Proveedor ISP',
		path: '/form/isplink/add',
		desc: 'Registra proveedores de red.',
		permission: PERMISSIONS.ISP_LINKS.CREATE,
		icon: 'wifi' as IconName
	},
	ADD_SITE: {
		title: 'Agregar Nuevo Sitio',
		path: '/form/site/add',
		desc: 'Área específica dentro de una ubicación.',
		permission: PERMISSIONS.SITES.CREATE,
		icon: 'mapPin' as IconName
	},
	ADD_CITY: {
		title: 'Agregar Nueva Ciudad',
		path: '/form/city/add',
		desc: 'Añade ciudad al catálogo.',
		permission: PERMISSIONS.CITIES.CREATE,
		icon: 'map' as IconName
	},
	FORM_REGION: {
		title: 'Gestión de Regiones',
		path: '/form/region',
		desc: 'Gestiona regiones por zona.',
		permission: PERMISSIONS.REGIONS.READ,
		icon: 'flag' as IconName
	},
	FORM_DIRECTORY: {
		title: 'Catálogo de Formularios',
		path: '/form',
		desc: 'Acceso a formularios de marcas, procesadores, cargos y catálogos.',
		anyOfPermissions: FORM_DIRECTORY_PERMISSIONS,
		icon: 'edit' as IconName,
		exactMatch: true
	},
	ADD_PERMISSION: {
		title: 'Agregar Nuevo Permiso',
		path: '/form/permission/add',
		desc: 'Crea permisos individuales.',
		permission: PERMISSIONS.PERMISSIONS.CREATE,
		icon: 'keyRound' as IconName
	},
	ADD_GROUP: {
		title: 'Agregar Grupo de Permisos',
		path: '/form/permission-groups/add',
		desc: 'Agrupa autorizaciones.',
		permission: PERMISSIONS.PERMISSION_GROUPS.CREATE,
		icon: 'users' as IconName
	},
	ADD_POLICY: {
		title: 'Agregar Nueva Política',
		path: '/form/access-policy/add',
		desc: 'Define reglas de seguridad.',
		permission: PERMISSIONS.ACCESS_POLICIES.CREATE,
		icon: 'shieldCheck' as IconName
	},
	ADMIN_CACHE: {
		title: 'Limpiar Caché',
		path: '/form/admin-clear-cache',
		desc: 'Mantenimiento del sistema.',
		permission: PERMISSIONS.ADMIN.CLEAR_CACHE,
		icon: 'database' as IconName
	},
	SUPPORT_FORMATS: {
		title: 'Formatos de Soporte',
		path: '/support-formats',
		desc: 'Impresión de actas y formatos de control.',
		anyOfPermissions: SUPPORT_FORMATS_PERMISSIONS,
		icon: 'scrollText' as IconName
	},
	TICKETS: {
		title: 'Mesa de Ayuda y Tickets',
		path: '/tickets',
		desc: 'Gestión de solicitudes, colas por unidad, aprobaciones y SLA.',
		anyOfPermissions: [
			PERMISSIONS.TICKETS.READ_OWN,
			PERMISSIONS.TICKETS.READ,
			PERMISSIONS.TICKETS.READ_LIST,
			PERMISSIONS.TICKETS.READ_DASHBOARD,
			PERMISSIONS.TICKET_CATALOG.READ_LIST
		],
		icon: 'chipboardList' as IconName
	},
	LEGACY_TICKETS: {
		title: 'Tickets SharePoint (Legacy)',
		path: '/legacy-tickets',
		desc: 'Consulta, filtrado y exportación de snapshots legacy de SharePoint.',
		permission: PERMISSIONS.ADMIN.CLEAR_CACHE,
		icon: 'fileSpreadsheet' as IconName
	},
	PAYMENT_SCHEDULES: {
		title: 'Calendarios de Pagos',
		path: '/payment-schedules',
		desc: 'Calendarios corporativos de pago.',
		icon: 'calendar' as IconName
	},
	EMPLOYEE_SIGNATURE: {
		title: 'Firma Corporativa',
		path: '/employee-signature',
		desc: 'Generador de firma de correo corporativo.',
		icon: 'signature' as IconName
	},
	USER_MANAGEMENT: {
		title: 'Gestión de Usuarios',
		path: '/user-management',
		desc: 'Administra cuentas de acceso al sistema.',
		permission: PERMISSIONS.USERS.READ_LIST,
		icon: 'userCog' as IconName
	},
	SETTINGS: {
		title: 'Configuración',
		path: '/settings',
		desc: 'Preferencias generales de la aplicación.',
		permission: PERMISSIONS.SETTINGS.UPDATE,
		icon: 'settings' as IconName
	}
}

/**
 * Entradas de tickets según feature flags:
 * - `ticketsModule` activo: consola nueva en `/tickets` (+ legacy en `/legacy-tickets` si `tickets`).
 * - `ticketsModule` inactivo: solo el legacy SharePoint en su ruta original `/tickets` (comportamiento de producción).
 */
function getTicketNavItems() {
	if (FEATURE_FLAGS.ticketsModule) {
		return FEATURE_FLAGS.tickets ? [ITEMS.TICKETS, ITEMS.LEGACY_TICKETS] : [ITEMS.TICKETS]
	}
	if (!FEATURE_FLAGS.tickets) return []
	return [
		{
			...ITEMS.LEGACY_TICKETS,
			title: 'Gestor de Tickets',
			path: '/tickets',
			desc: 'Consulta, filtrado y exportación de tickets SharePoint.'
		}
	]
}

/** Vista actual por Categoría Operativa */
export const navigationByCategory: Navigation[] = [
	{
		label: 'Análisis y Monitoreo',
		navs: [
			ITEMS.DASH_COMPUTER,
			ITEMS.DASH_HARDWARE,
			ITEMS.DASH_SHIPMENTS,
			ITEMS.MON_LOCATION,
			ITEMS.MON_DEVICE,
			ITEMS.MAP_AGENCY,
			ITEMS.MAP_ADMIN
		]
	},
	{
		label: 'Gestión de Activos',
		navs: [
			ITEMS.LIST_COMPUTER,
			ITEMS.LIST_MONITOR,
			ITEMS.LIST_PRINTER,
			ITEMS.LIST_FIN_PRINTER,
			ITEMS.LIST_PARTS,
			ITEMS.LIST_MIGRATION,
			ITEMS.LOCATION_EXPLORER,
			ITEMS.INVENTORY_AUDIT,
			ITEMS.DEVICE_IMPORT,
			ITEMS.SOFTWARE_HUB,
			ITEMS.ADD_DEVICE,
			ITEMS.ADD_MODEL,
			ITEMS.LIST_MODEL,
			ITEMS.ADD_BRAND,
			ITEMS.ADD_PROCESSOR,
			ITEMS.ADD_OPERATING_SYSTEM,
			ITEMS.ADD_SOFTWARE_PROFILE,
			ITEMS.ADD_MIGRATION
		]
	},
	{
		label: 'Logística y Envíos',
		navs: [
			ITEMS.LIST_SHIPMENT,
			ITEMS.ADD_SHIPMENT,
			...getTicketNavItems(),
			ITEMS.TODOS,
			ITEMS.KNOWLEDGE_BASE,
			ITEMS.ADD_MANUAL,
			ITEMS.ADD_KNOWN_ERROR
		]
	},
	{
		label: 'Organización y Personal',
		navs: [
			ITEMS.LIST_USERS,
			ITEMS.ORGANIZATION_CHART,
			ITEMS.LIST_CATALOGS,
			ITEMS.ADD_EMPLOYEE,
			ITEMS.ADD_UNIT,
			ITEMS.ADD_CARGO
		]
	},
	{
		label: 'Ubicaciones y Sitios',
		navs: [
			ITEMS.LIST_LOCATION,
			ITEMS.ADD_LOCATION,
			ITEMS.ADD_ISP,
			ITEMS.ADD_SITE,
			ITEMS.ADD_CITY,
			ITEMS.FORM_REGION
		]
	},
	{
		label: 'Sistema',
		navs: [
			ITEMS.LIST_HISTORY,
			ITEMS.LIST_ACCESS,
			ITEMS.ADD_PERMISSION,
			ITEMS.ADD_GROUP,
			ITEMS.ADD_POLICY,
			ITEMS.ADMIN_CACHE
		]
	}
]

/** Nueva Vista por Tipo de Acción */
export const navigationByType: Navigation[] = [
	{
		label: 'Paneles y Monitoreo',
		navs: [
			ITEMS.DASH_COMPUTER,
			ITEMS.DASH_HARDWARE,
			ITEMS.DASH_SHIPMENTS,
			ITEMS.MON_LOCATION,
			ITEMS.MON_DEVICE,
			ITEMS.MAP_AGENCY,
			ITEMS.MAP_ADMIN
		]
	},
	{
		label: 'Listados e Inventario',
		navs: [
			ITEMS.LIST_COMPUTER,
			ITEMS.LIST_MONITOR,
			ITEMS.LIST_PRINTER,
			ITEMS.LIST_FIN_PRINTER,
			ITEMS.LIST_PARTS,
			ITEMS.LIST_MODEL,
			ITEMS.LIST_USERS,
			ITEMS.ORGANIZATION_CHART,
			ITEMS.LIST_LOCATION,
			ITEMS.LOCATION_EXPLORER,
			ITEMS.LIST_SHIPMENT,
			...getTicketNavItems(),
			ITEMS.TODOS,
			ITEMS.KNOWLEDGE_BASE,
			ITEMS.LIST_MIGRATION,
			ITEMS.LIST_CATALOGS,
			ITEMS.INVENTORY_AUDIT,
			ITEMS.DEVICE_IMPORT,
			ITEMS.SOFTWARE_HUB,
			ITEMS.LIST_HISTORY,
			ITEMS.LIST_ACCESS
		]
	},
	{
		label: 'Registros y Formularios',
		navs: [
			ITEMS.ADD_DEVICE,
			ITEMS.ADD_SHIPMENT,
			ITEMS.ADD_EMPLOYEE,
			ITEMS.ADD_LOCATION,
			ITEMS.ADD_MODEL,
			ITEMS.ADD_BRAND,
			ITEMS.ADD_PROCESSOR,
			ITEMS.ADD_OPERATING_SYSTEM,
			ITEMS.ADD_SOFTWARE_PROFILE,
			ITEMS.ADD_MANUAL,
			ITEMS.ADD_KNOWN_ERROR,
			ITEMS.ADD_UNIT,
			ITEMS.ADD_CARGO,
			ITEMS.ADD_SITE,
			ITEMS.ADD_ISP,
			ITEMS.ADD_CITY,
			ITEMS.ADD_MIGRATION,
			ITEMS.FORM_REGION
		]
	},
	{
		label: 'Configuración y Seguridad',
		navs: [ITEMS.ADD_PERMISSION, ITEMS.ADD_GROUP, ITEMS.ADD_POLICY, ITEMS.ADMIN_CACHE]
	}
]

// Exportamos por defecto la versión original para no romper nada,
// pero ahora tenemos ambas disponibles.
export const navigation = navigationByCategory

export const glpiHomeItem: Navs = {
	title: 'Inicio',
	path: '/',
	desc: 'Resumen general de inventario y accesos rápidos.',
	icon: 'home'
}

/** Estructura modular estilo GLPI para la barra lateral */
export const glpiNavigationGroups: GlpiNavigationGroup[] = [
	{
		id: 'monitoring',
		label: 'Tableros y Monitoreo',
		icon: 'activity',
		navs: [
			ITEMS.DASH_COMPUTER,
			ITEMS.DASH_HARDWARE,
			ITEMS.DASH_SHIPMENTS,
			ITEMS.MON_LOCATION,
			ITEMS.MON_DEVICE,
			ITEMS.MAP_AGENCY,
			ITEMS.MAP_ADMIN
		]
	},
	{
		id: 'assets',
		label: 'Activos',
		icon: 'laptop',
		navs: [
			ITEMS.LIST_COMPUTER,
			ITEMS.LIST_MONITOR,
			ITEMS.LIST_PRINTER,
			ITEMS.LIST_FIN_PRINTER,
			ITEMS.LIST_PARTS,
			ITEMS.LIST_MODEL,
			ITEMS.LIST_MIGRATION,
			ITEMS.LOCATION_EXPLORER,
			ITEMS.INVENTORY_AUDIT,
			ITEMS.DEVICE_IMPORT,
			ITEMS.SOFTWARE_HUB,
			ITEMS.ADD_DEVICE,
			ITEMS.ADD_OPERATING_SYSTEM
		]
	},
	{
		id: 'support',
		label: 'Logística y Soporte',
		icon: 'chipboardList',
		navs: [
			ITEMS.LIST_SHIPMENT,
			ITEMS.ADD_SHIPMENT,
			...getTicketNavItems(),
			ITEMS.TODOS,
			ITEMS.KNOWLEDGE_BASE,
			ITEMS.ADD_MANUAL,
			ITEMS.ADD_KNOWN_ERROR,
			ITEMS.SUPPORT_FORMATS,
			ITEMS.PAYMENT_SCHEDULES,
			ITEMS.EMPLOYEE_SIGNATURE
		]
	},
	{
		id: 'organization',
		label: 'Organización y Catálogos',
		icon: 'building',
		navs: [
			ITEMS.LIST_USERS,
			ITEMS.ORGANIZATION_CHART,
			ITEMS.LIST_LOCATION,
			ITEMS.LIST_CATALOGS,
			ITEMS.ADD_EMPLOYEE,
			ITEMS.ADD_LOCATION,
			ITEMS.FORM_REGION,
			ITEMS.FORM_DIRECTORY
		]
	},
	{
		id: 'admin',
		label: 'Administración',
		icon: 'shieldCheck',
		navs: [
			ITEMS.USER_MANAGEMENT,
			ITEMS.LIST_ACCESS,
			ITEMS.LIST_HISTORY,
			ITEMS.SETTINGS,
			ITEMS.ADMIN_CACHE
		]
	}
]

export const stripQueryFromPath = (path: string): string => {
	const [cleanPath] = path.split('?')
	return cleanPath || '/'
}

export const isNavPathActive = (
	currentPathname: string,
	itemPath: string,
	exactMatch = false
): boolean => {
	const target = stripQueryFromPath(itemPath)
	if (exactMatch || target === '/' || target === '/form') {
		return currentPathname === target
	}
	return currentPathname === target || currentPathname.startsWith(`${target}/`)
}

export const findActiveGlpiGroupId = (
	currentPathname: string,
	groups: GlpiNavigationGroup[]
): string | null => {
	for (const group of groups) {
		if (
			group.navs.some(item =>
				isNavPathActive(currentPathname, item.path, item.exactMatch)
			)
		) {
			return group.id
		}
	}
	return null
}

export const findActiveNavTitle = (
	currentPathname: string,
	groups: GlpiNavigationGroup[]
): string => {
	if (currentPathname === '/') {
		return glpiHomeItem.title
	}
	for (const group of groups) {
		const match = group.navs.find(item =>
			isNavPathActive(currentPathname, item.path, item.exactMatch)
		)
		if (match) {
			return match.title
		}
	}
	if (currentPathname.startsWith('/profile')) return 'Mi Perfil'
	if (currentPathname.startsWith('/device/')) return 'Detalle de Dispositivo'
	if (currentPathname.startsWith('/employee/')) return 'Detalle de Empleado'
	if (currentPathname.startsWith('/location/')) return 'Detalle de Ubicación'
	if (currentPathname.startsWith('/form/')) return 'Formulario'
	return 'Inventario'
}

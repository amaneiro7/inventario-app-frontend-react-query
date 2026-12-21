import { PERMISSIONS, type Permission } from '@/shared/config/permissions'
import { type IconName } from '@/shared/ui/icon/Icon'

export const CATALOG_TAB_IDS = [
	'brand',
	'processor',
	'operatingsystem',
	'cargo',
	'unidad',
	'city',
	'site',
	'isplink'
] as const

export type CatalogTabId = (typeof CATALOG_TAB_IDS)[number]

export interface CatalogTabMeta {
	id: CatalogTabId
	label: string
	singularLabel: string
	description: string
	icon: IconName
	readListPermission: Permission
	readPermission: Permission
	createPermission: Permission
	addPath: string
	addLabel: string
	editBasePath: string
	stateKey: string
	searchPlaceholder: string
}

export const CATALOG_TABS: CatalogTabMeta[] = [
	{
		id: 'brand',
		label: 'Marcas',
		singularLabel: 'marca',
		description: 'Fabricantes y marcas comerciales vinculadas a las categorías de inventario.',
		icon: 'layers',
		readListPermission: PERMISSIONS.BRANDS.READ_LIST,
		readPermission: PERMISSIONS.BRANDS.READ,
		createPermission: PERMISSIONS.BRANDS.CREATE,
		addPath: '/form/brand/add',
		addLabel: 'Nueva marca',
		editBasePath: '/form/brand/edit',
		stateKey: 'brand',
		searchPlaceholder: 'Buscar marca por nombre...'
	},
	{
		id: 'processor',
		label: 'Procesadores',
		singularLabel: 'procesador',
		description: 'Modelos de CPU, colección, núcleos, hilos y frecuencia base.',
		icon: 'cpu',
		readListPermission: PERMISSIONS.PROCESSORS.READ_LIST,
		readPermission: PERMISSIONS.PROCESSORS.READ,
		createPermission: PERMISSIONS.PROCESSORS.CREATE,
		addPath: '/form/processor/add',
		addLabel: 'Nuevo procesador',
		editBasePath: '/form/processor/edit',
		stateKey: 'processor',
		searchPlaceholder: 'Buscar procesador por nombre...'
	},
	{
		id: 'operatingsystem',
		label: 'Sistemas Operativos',
		singularLabel: 'sistema operativo',
		description: 'Versiones, familias y compilaciones de sistemas operativos registrados.',
		icon: 'sliders',
		readListPermission: PERMISSIONS.OPERATING_SYSTEM.READ_LIST,
		readPermission: PERMISSIONS.OPERATING_SYSTEM.READ,
		createPermission: PERMISSIONS.OPERATING_SYSTEM.CREATE,
		addPath: '/form/operating-system/add',
		addLabel: 'Nuevo sistema operativo',
		editBasePath: '/form/operating-system/edit',
		stateKey: 'operatingSystem',
		searchPlaceholder: 'Buscar sistema operativo por nombre...'
	},
	{
		id: 'cargo',
		label: 'Cargos',
		singularLabel: 'cargo',
		description: 'Puestos de trabajo y unidades organizacionales asociadas.',
		icon: 'briefcase',
		readListPermission: PERMISSIONS.CARGOS.READ_LIST,
		readPermission: PERMISSIONS.CARGOS.READ,
		createPermission: PERMISSIONS.CARGOS.CREATE,
		addPath: '/form/cargo/add',
		addLabel: 'Nuevo cargo',
		editBasePath: '/form/cargo/edit',
		stateKey: 'cargo',
		searchPlaceholder: 'Buscar cargo por nombre...'
	},
	{
		id: 'unidad',
		label: 'Unidades',
		singularLabel: 'unidad',
		description: 'Estructura jerárquica de unidades, códigos internos y centros de costo.',
		icon: 'building',
		readListPermission: PERMISSIONS.UNIDADES.READ_LIST,
		readPermission: PERMISSIONS.UNIDADES.READ,
		createPermission: PERMISSIONS.UNIDADES.CREATE,
		addPath: '/form/unidad/add',
		addLabel: 'Nueva unidad',
		editBasePath: '/form/unidad/edit',
		stateKey: 'Unidad',
		searchPlaceholder: 'Buscar unidad por nombre...'
	},
	{
		id: 'city',
		label: 'Ciudades',
		singularLabel: 'ciudad',
		description: 'Ciudades registradas por estado y región geográfica.',
		icon: 'map',
		readListPermission: PERMISSIONS.CITIES.READ_LIST,
		readPermission: PERMISSIONS.CITIES.READ,
		createPermission: PERMISSIONS.CITIES.CREATE,
		addPath: '/form/city/add',
		addLabel: 'Nueva ciudad',
		editBasePath: '/form/city/edit',
		stateKey: 'city',
		searchPlaceholder: 'Buscar ciudad por nombre...'
	},
	{
		id: 'site',
		label: 'Sitios',
		singularLabel: 'sitio',
		description: 'Sedes o establecimientos físicos asociados a cada ciudad.',
		icon: 'mapPin',
		readListPermission: PERMISSIONS.SITES.READ_LIST,
		readPermission: PERMISSIONS.SITES.READ,
		createPermission: PERMISSIONS.SITES.CREATE,
		addPath: '/form/site/add',
		addLabel: 'Nuevo sitio',
		editBasePath: '/form/site/edit',
		stateKey: 'site',
		searchPlaceholder: 'Buscar sitio por nombre...'
	},
	{
		id: 'isplink',
		label: 'Enlaces ISP',
		singularLabel: 'enlace ISP',
		description: 'Proveedores y enlaces de conectividad registrados.',
		icon: 'wifi',
		readListPermission: PERMISSIONS.ISP_LINKS.READ_LIST,
		readPermission: PERMISSIONS.ISP_LINKS.READ,
		createPermission: PERMISSIONS.ISP_LINKS.CREATE,
		addPath: '/form/isplink/add',
		addLabel: 'Nuevo enlace ISP',
		editBasePath: '/form/isplink/edit',
		stateKey: 'ISPLink',
		searchPlaceholder: 'Buscar proveedor ISP...'
	}
]

export const CATALOG_READ_LIST_PERMISSIONS: Permission[] = CATALOG_TABS.map(
	tab => tab.readListPermission
)

/**
 * Filtra las pestañas de catálogos según los permisos de lectura del usuario.
 */
export function getPermittedCatalogTabs(
	hasPermission: (permission?: Permission) => boolean
): CatalogTabMeta[] {
	return CATALOG_TABS.filter(tab => hasPermission(tab.readListPermission))
}

/**
 * Resuelve la pestaña activa a partir del parámetro `?tab=` manteniendo un fallback válido.
 */
export function resolveActiveCatalogTab(
	requestedTab: string | null | undefined,
	permittedTabs: CatalogTabMeta[]
): CatalogTabMeta | null {
	if (permittedTabs.length === 0) return null
	if (!requestedTab) return permittedTabs[0]
	const normalized = requestedTab.trim().toLowerCase()
	return permittedTabs.find(tab => tab.id === normalized) ?? permittedTabs[0]
}

/**
 * Construye la ruta de edición para un registro específico de catálogo.
 */
export function buildEditCatalogPath(editBasePath: string, id: string): string {
	return `${editBasePath}/${encodeURIComponent(id)}`
}

/**
 * Empaqueta la entidad en `location.state` bajo la clave esperada por su hook `*InitialData`.
 */
export function buildEditCatalogState<T>(stateKey: string, item: T): Record<string, T> {
	return { [stateKey]: item }
}

/**
 * Formatea una fecha ISO de forma segura para las tablas de catálogos.
 */
export function formatCatalogDate(value?: string | null): string {
	if (!value) return '—'
	const parsed = new Date(value)
	if (Number.isNaN(parsed.getTime())) return '—'
	return new Intl.DateTimeFormat('es-VE', {
		dateStyle: 'medium'
	}).format(parsed)
}

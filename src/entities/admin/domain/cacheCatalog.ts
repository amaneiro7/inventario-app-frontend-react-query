export type CacheCatalogGroup =
	| 'Inventario'
	| 'Monitoreo'
	| 'Software & KB'
	| 'Operación'
	| 'Organización & Seguridad'
	| 'Catálogos'

export interface CacheCatalogItem {
	key: string
	label: string
	pattern: string
	group: CacheCatalogGroup
}

export const CACHE_CLEAR_GROUP_ORDER: readonly CacheCatalogGroup[] = [
	'Inventario',
	'Monitoreo',
	'Software & KB',
	'Operación',
	'Organización & Seguridad',
	'Catálogos'
]

export const CACHE_CLEAR_CATALOG: CacheCatalogItem[] = [
	// --- Global ---
	{ key: 'all', label: 'Limpiar toda la caché', pattern: '*', group: 'Operación' },

	// --- Inventario ---
	{ key: 'devices', label: 'Dispositivos', pattern: 'devices:*', group: 'Inventario' },
	{
		key: 'hardwareEvaluation',
		label: 'Evaluación de Hardware',
		pattern: 'hardwareEvaluation:*',
		group: 'Inventario'
	},
	{
		key: 'migrationRule',
		label: 'Reglas de Migración',
		pattern: 'migrationRule:*',
		group: 'Inventario'
	},
	{
		key: 'shipments',
		label: 'Envíos y Dashboard Logístico',
		pattern: 'shipments:*',
		group: 'Inventario'
	},

	// --- Monitoreo & Uptime ---
	{
		key: 'deviceMonitoring',
		label: 'Monitoreo y Uptime de Equipos',
		pattern: 'deviceMonitoring:*',
		group: 'Monitoreo'
	},

	// --- Software & Base de Conocimiento ---
	{
		key: 'software',
		label: 'Software y Dashboard',
		pattern: 'software:*',
		group: 'Software & KB'
	},
	{
		key: 'softwareLicenses',
		label: 'Licencias de Software',
		pattern: 'softwareLicenses:*',
		group: 'Software & KB'
	},
	{
		key: 'softwareAssignments',
		label: 'Asignaciones de Software',
		pattern: 'softwareAssignments:*',
		group: 'Software & KB'
	},
	{
		key: 'softwareProfiles',
		label: 'Perfiles de Software',
		pattern: 'softwareProfiles:*',
		group: 'Software & KB'
	},
	{ key: 'manuals', label: 'Manuales (KB)', pattern: 'manuals:*', group: 'Software & KB' },
	{
		key: 'knownErrors',
		label: 'Errores Conocidos (KB)',
		pattern: 'knownErrors:*',
		group: 'Software & KB'
	},
	{
		key: 'knowledgeBaseDashboard',
		label: 'Dashboard Base de Conocimiento',
		pattern: 'knowledgeBase:dashboard',
		group: 'Software & KB'
	},

	// --- Operación ---
	{ key: 'todos', label: 'Tareas (To-Do)', pattern: 'todos:*', group: 'Operación' },
	{
		key: 'appSettings',
		label: 'Configuración del Sistema',
		pattern: 'appSettings:*',
		group: 'Operación'
	},

	// --- Organización & Seguridad ---
	{ key: 'users', label: 'Usuarios', pattern: 'users:*', group: 'Organización & Seguridad' },
	{ key: 'roles', label: 'Roles', pattern: 'roles:*', group: 'Organización & Seguridad' },
	{
		key: 'accessPolicies',
		label: 'Políticas de Acceso (ABAC)',
		pattern: 'accessPolicies:*',
		group: 'Organización & Seguridad'
	},
	{
		key: 'permissionGroups',
		label: 'Grupos de Permisos',
		pattern: 'permissionGroups:*',
		group: 'Organización & Seguridad'
	},
	{
		key: 'permissions',
		label: 'Permisos',
		pattern: 'permissions:*',
		group: 'Organización & Seguridad'
	},
	{
		key: 'unidad',
		label: 'Unidades / Vicepresidencias',
		pattern: 'unidad:*',
		group: 'Organización & Seguridad'
	},
	{ key: 'cargos', label: 'Cargos', pattern: 'cargos:*', group: 'Organización & Seguridad' },

	// --- Catálogos de Hardware / OS ---
	{ key: 'brands', label: 'Marcas', pattern: 'brands:*', group: 'Catálogos' },
	{ key: 'categories', label: 'Categorías', pattern: 'categories:*', group: 'Catálogos' },
	{
		key: 'mainCategories',
		label: 'Categorías Principales',
		pattern: 'mainCategories:*',
		group: 'Catálogos'
	},
	{ key: 'status', label: 'Estatus de Dispositivos', pattern: 'status:*', group: 'Catálogos' },
	{ key: 'processors', label: 'Procesadores', pattern: 'processors:*', group: 'Catálogos' },
	{
		key: 'memoryRamType',
		label: 'Tipos de RAM',
		pattern: 'memoryRamType:*',
		group: 'Catálogos'
	},
	{
		key: 'hardDriveType',
		label: 'Tipos de Disco',
		pattern: 'hardDriveType:*',
		group: 'Catálogos'
	},
	{
		key: 'hardDriveCapacities',
		label: 'Capacidades de Disco',
		pattern: 'hardDriveCapacities:*',
		group: 'Catálogos'
	},
	{
		key: 'operatingSystem',
		label: 'Versiones de OS',
		pattern: 'operatingSystem:*',
		group: 'Catálogos'
	},
	{
		key: 'operatingSystemFamily',
		label: 'Familias de OS',
		pattern: 'operatingSystemFamily:*',
		group: 'Catálogos'
	},
	{
		key: 'operatingSystemArq',
		label: 'Arquitecturas de OS',
		pattern: 'operatingSystemArq:*',
		group: 'Catálogos'
	},
	{ key: 'inputTypes', label: 'Tipos de Entrada', pattern: 'inputTypes:*', group: 'Catálogos' }
]

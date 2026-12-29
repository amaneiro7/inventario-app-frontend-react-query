/**
 * Single source of truth for all permissions in the system.
 * Using `as const` allows TypeScript to infer the exact string literal types,
 * enabling type safety and autocompletion.
 */
export const PERMISSIONS = {
	ACCESS_POLICIES: {
		READ: 'access-policies:read',
		READ_LIST: 'access-policies:read-list',
		CREATE: 'access-policies:create',
		UPDATE: 'access-policies:update',
		DELETE: 'access-policies:delete',
		ASSIGN: 'access-policies:assign',
		UNASSIGN: 'access-policies:unassign'
	},
	ADMIN: {
		CLEAR_CACHE: 'admin:clear-cache'
	},
	PERMISSION_GROUPS: {
		CREATE: 'permission-groups:create',
		READ: 'permission-groups:read',
		READ_LIST: 'permission-groups:read-list',
		UPDATE: 'permission-groups:update',
		DELETE: 'permission-groups:delete'
	},
	PERMISSIONS: {
		CREATE: 'permissions:create',
		READ_LIST: 'permissions:read-list',
		READ: 'permissions:read',
		UPDATE: 'permissions:update',
		DELETE: 'permissions:delete'
	},
	BRANDS: {
		CREATE: 'brands:create',
		READ_LIST: 'brands:read-list',
		READ: 'brands:read',
		UPDATE: 'brands:update'
	},
	MAIN_CATEGORIES: {
		READ_LIST: 'main-categories:read-list',
		READ: 'main-categories:read'
	},
	CATEGORIES: {
		READ_LIST: 'categories:read-list',
		READ: 'categories:read'
	},
	DASHBOARD: {
		READ: 'dashboard:read',
		READ_COMPUTER_DASHBOARD: 'dashboard:read-computer-dashboard',
		READ_MONITOR_DASHBOARD: 'dashboard:read-monitor-dashboard',
		READ_PRINTER_DASHBOARD: 'dashboard:read-printer-dashboard',
		READ_PARTS_DASHBOARD: 'dashboard:read-parts-dashboard',
		READ_FINANTIAL_PRINTER_DASHBOARD: 'dashboard:read-finantial-printer-dashboard',
		READ_EMPLOYEE_DASHBOARD: 'dashboard:read-employee-dashboard',
		READ_HARDWARE_EVALUATION_DASHBOARD: 'dashboard:read-hardware-evaluation-dashboard',
		DOWNLOAD_HARDWARE_EVALUATION_DASHBOARD: 'dashboard:hardware-evaluation-dashboard:download'
	},
	DEVICES: {
		READ_LIST: 'devices:read-list',
		READ_PING_STATUS: 'devices:read-ping-status',
		DOWNLOAD: 'devices:download',
		READ_MONITORING_DASHBOARD: 'devices:read-monitoring-dashboard',
		READ_MONITORING_BY_STATE_DASHBOARD: 'devices:read-monitoring-by-state-dashboard',
		READ_MONITORING_BY_LOCATION_DASHBOARD: 'devices:read-monitoring-by-location-dashboard',
		READ: 'devices:read',
		CREATE: 'devices:create',
		UPDATE: 'devices:update',
		EDIT_IMMUTABLE_FIELDS: 'devices:edit-immutable-fields',
		DELETE: 'devices:delete'
	},
	MIGRATION_RULES: {
		READ_LIST: 'migration-rules:read-list',
		READ: 'migration-rules:read',
		CREATE: 'migration-rules:create',
		UPDATE: 'migration-rules:update',
		DELETE: 'migration-rules:delete'
	},
	CENTRO_TRABAJOS: {
		READ_LIST: 'centro-trabajos:read-list',
		READ: 'centro-trabajos:read',
		CREATE: 'centro-trabajos:create',
		UPDATE: 'centro-trabajos:update',
		DELETE: 'centro-trabajos:delete'
	},
	CENTRO_COSTOS: {
		READ_LIST: 'centro-costos:read-list',
		READ: 'centro-costos:read',
		CREATE: 'centro-costos:create',
		UPDATE: 'centro-costos:update',
		DELETE: 'centro-costos:delete'
	},
	EMPLOYEES: {
		READ_LIST: 'employees:read-list',
		READ: 'employees:read',
		DOWNLOAD: 'employees:download',
		CREATE: 'employees:create',
		UPDATE: 'employees:update',
		EDIT_IMMUTABLE_FIELDS: 'employees:edit-immutable-fields',
		DELETE: 'employees:delete'
	},
	CARGOS: {
		READ_LIST: 'cargos:read-list',
		READ: 'cargos:read',
		CREATE: 'cargos:create',
		UPDATE: 'cargos:update'
	},
	DEPARTAMENTOS: {
		READ_LIST: 'departamentos:read-list',
		READ: 'departamentos:read',
		CREATE: 'departamentos:create',
		UPDATE: 'departamentos:update'
	},
	UNIDADES: {
		READ_LIST: 'unidades:read-list',
		READ: 'unidades:read',
		CREATE: 'unidades:create',
		UPDATE: 'unidades:update'
	},
	DIRECTIVAS: {
		READ_LIST: 'directivas:read-list',
		READ: 'directivas:read',
		CREATE: 'directivas:create',
		UPDATE: 'directivas:update'
	},
	VICEPRESIDENCIA_EJECUTIVAS: {
		READ_LIST: 'vicepresidencia-ejecutivas:read-list',
		READ: 'vicepresidencia-ejecutivas:read',
		CREATE: 'vicepresidencia-ejecutivas:create',
		UPDATE: 'vicepresidencia-ejecutivas:update'
	},
	VICEPRESIDENCIAS: {
		READ_LIST: 'vicepresidencias:read-list',
		READ: 'vicepresidencias:read',
		CREATE: 'vicepresidencias:create',
		UPDATE: 'vicepresidencias:update'
	},
	MEMORY_RAM_TYPES: {
		READ_LIST: 'memory-ram-types:read-list',
		READ: 'memory-ram-types:read'
	},
	HARDDRIVECAPACITIES: {
		READ_LIST: 'hard-drive-capacities:read-list',
		READ: 'hard-drive-capacities:read'
	},
	HARDDRIVETYPES: {
		READ_LIST: 'hard-drive-types:read-list',
		READ: 'hard-drive-types:read'
	},
	OPERATING_SYSTEM: {
		READ_LIST: 'operating-systems:read-list',
		READ: 'operating-systems:read',
		CREATE: 'operating-systems:create',
		UPDATE: 'operating-systems:update',
		DELETE: 'operating-systems:delete'
	},
	OPERATING_SYSTEM_ARQ: {
		READ_LIST: 'operating-system-arqs:read-list',
		READ: 'operating-system-arqs:read'
	},
	INPUT_TYPE: {
		READ_LIST: 'input-type:read-list',
		READ: 'input-type:read'
	},
	MODELS: {
		READ_LIST: 'models:read-list',
		READ: 'models:read',
		DOWNLOAD: 'models:download',
		CREATE: 'models:create',
		UPDATE: 'models:update'
	},
	PROCESSORS: {
		READ_LIST: 'processors:read-list',
		READ: 'processors:read',
		CREATE: 'processors:create',
		UPDATE: 'processors:update',
		DELETE: 'processors:delete'
	},
	HISTORY: {
		READ_LIST: 'history:read-list',
		READ_DASHBOARD: 'history:read-dashboard'
	},
	LOCATIONS: {
		READ_LIST: 'locations:read-list',
		READ_PING_STATUS: 'locations:read-ping-status',
		READ_MONITORING_DASHBOARD: 'locations:read-monitoring-dashboard',
		READ_MONITORING_BY_STATE_DASHBOARD: 'locations:read-monitoring-by-state-dashboard',
		READ_MONITORING_BY_LOCATION_DASHBOARD: 'locations:read-monitoring-by-location-dashboard',
		READ: 'locations:read',
		CREATE: 'locations:create',
		UPDATE: 'locations:update'
	},
	ADMINISTRATIVE_REGIONS: {
		READ_LIST: 'administrative-regions:read-list'
	},
	CITIES: {
		READ_LIST: 'cities:read-list',
		READ: 'cities:read',
		CREATE: 'cities:create',
		UPDATE: 'cities:update'
	},
	REGIONS: {
		READ_LIST: 'regions:read-list',
		READ: 'regions:read',
		UPDATE: 'regions:update'
	},
	STATES: {
		READ_LIST: 'states:read-list'
	},
	SITES: {
		READ_LIST: 'sites:read-list',
		READ: 'sites:read',
		CREATE: 'sites:create',
		UPDATE: 'sites:update'
	},
	ISP_LINKS: {
		READ_LIST: 'isp-links:read-list',
		READ: 'isp-links:read',
		CREATE: 'isp-links:create',
		UPDATE: 'isp-links:update'
	},
	SHIPMENTS: {
		READ_LIST: 'shipments:read-list',
		READ: 'shipments:read',
		CREATE: 'shipments:create',
		UPDATE: 'shipments:update'
	},
	LOCATION_STATUS: {
		READ_LIST: 'operational-status:read-list'
	},
	TYPE_OF_SITES: {
		READ_LIST: 'type-of-sites:read-list'
	},

	SETTINGS: {
		READ_LIST: 'settings:read-list',
		READ: 'settings:read',
		CREATE: 'settings:create',
		UPDATE: 'settings:update',
		READ_ALLOWED_DOMAINS: 'settings:read-allowed-domains'
	},
	STATUS: {
		READ_LIST: 'status:read-list',
		READ_DASHBOARD: 'status:read-dashboard'
	},
	USERS: {
		READ_LIST: 'users:read-list',
		READ: 'users:read',
		CREATE: 'users:create',
		UPDATE: 'users:update',
		RESET_PASSWORD: 'users:reset-password',
		UNLOCK: 'users:unlock',
		DISABLE: 'users:disable',
		REACTIVATE: 'users:reactivate'
	},
	ROLES: {
		READ_LIST: 'roles:read-list'
	},
	SOFTWARE: {
		READ_LIST: 'software:read-list',
		READ: 'software:read',
		CREATE: 'software:create',
		UPDATE: 'software:update',
		DELETE: 'software:delete'
	},
	SOFTWARE_LICENSES: {
		READ_LIST: 'software-licenses:read-list',
		READ: 'software-licenses:read',
		CREATE: 'software-licenses:create',
		UPDATE: 'software-licenses:update',
		DELETE: 'software-licenses:delete'
	},
	SOFTWARE_ASSIGNMENTS: {
		READ_LIST: 'software-assignments:read-list',
		READ: 'software-assignments:read',
		ASSIGN: 'software-assignments:assign',
		UNASSIGN: 'software-assignments:unassign'
	},
	SOFTWARE_PROFILES: {
		READ_LIST: 'software-profiles:read-list',
		READ: 'software-profiles:read',
		CREATE: 'software-profiles:create',
		UPDATE: 'software-profiles:update',
		DELETE: 'software-profiles:delete',
		APPLY: 'software-profiles:apply'
	},
	TODOS: {
		READ_LIST: 'todos:read-list',
		READ: 'todos:read',
		CREATE: 'todos:create',
		CREATE_TEAM: 'todos:create-team',
		CREATE_BULK: 'todos:create-bulk',
		ASSIGN: 'todos:assign',
		CLAIM: 'todos:claim',
		UPDATE: 'todos:update',
		DELETE: 'todos:delete'
	},
	MANUALS: {
		READ_LIST: 'manuals:read-list',
		READ: 'manuals:read',
		DOWNLOAD: 'manuals:download',
		CREATE: 'manuals:create',
		UPDATE: 'manuals:update',
		PUBLISH: 'manuals:publish',
		DELETE: 'manuals:delete'
	},
	KNOWN_ERRORS: {
		READ_LIST: 'known-errors:read-list',
		READ: 'known-errors:read',
		CREATE: 'known-errors:create',
		UPDATE: 'known-errors:update',
		VERIFY: 'known-errors:verify',
		DELETE: 'known-errors:delete'
	},
	IMPORTS: {
		PREVIEW: 'imports:preview',
		APPLY: 'imports:apply',
		READ_ALIASES: 'imports:read-aliases',
		MANAGE_ALIASES: 'imports:manage-aliases'
	},
	TICKET_CATALOG: {
		READ_PORTAL: 'ticket-catalog:read-portal',
		READ_LIST: 'ticket-catalog:read-list',
		MANAGE: 'ticket-catalog:manage'
	},
	TICKETS: {
		READ_OWN: 'tickets:read-own',
		READ_LIST: 'tickets:read-list',
		READ: 'tickets:read',
		CREATE: 'tickets:create',
		CREATE_ON_BEHALF: 'tickets:create-on-behalf',
		CREATE_FOR_OWN_UNIT: 'tickets:create-for-own-unit',
		CLAIM: 'tickets:claim',
		ASSIGN: 'tickets:assign',
		UPDATE: 'tickets:update',
		REDIRECT: 'tickets:redirect',
		RESOLVE: 'tickets:resolve',
		CLOSE: 'tickets:close',
		CANCEL: 'tickets:cancel',
		APPROVE: 'tickets:approve',
		COMMENT_INTERNAL: 'tickets:comment-internal',
		MANAGE_CROSS_UNIT: 'tickets:manage-cross-unit',
		READ_DASHBOARD: 'tickets:read-dashboard',
		RUN_JOBS: 'tickets:run-jobs'
	}

	// ... y así sucesivamente para todos los demás permisos.
} as const

// --- Tipos Derivados ---

// 1. Tipo que representa la estructura completa del objeto PERMISSIONS
type PermissionsObject = typeof PERMISSIONS

// 2. Mapeo de tipos para aplanar la estructura y extraer todos los valores
//    Esto crea un tipo temporal donde cada clave superior (ej. ACCESS_POLICIES)
//    contiene la unión de sus respectivos permisos (ej. 'access-policies:read' | ...)
type FlattenedPermissions = {
	[K in keyof PermissionsObject]: PermissionsObject[K][keyof PermissionsObject[K]]
}

// 3. Extracción de la unión de todos los valores del tipo aplanado.
//    Este es el tipo de unión de todas las cadenas de permisos posibles.
//    Ejemplo: 'access-policies:read' | 'permission-groups:create' | 'users:read' | ...
export type Permission = FlattenedPermissions[keyof FlattenedPermissions]

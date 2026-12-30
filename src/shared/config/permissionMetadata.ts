export type PermissionLevel = 'read' | 'write' | 'sensitive'

export interface PermissionMeta {
	code: string
	resource: string
	action: string
	moduleLabel: string
	actionLabel: string
	humanLabel: string
	level: PermissionLevel
	levelLabel: string
	badgeVariant: 'info-soft' | 'success-soft' | 'danger-soft'
	hint: string
}

export const PERMISSION_LEVEL_LABELS: Record<PermissionLevel, string> = {
	read: 'Lectura',
	write: 'Escritura',
	sensitive: 'Sensible / Admin'
}

const LEVEL_BADGE_VARIANT: Record<PermissionLevel, PermissionMeta['badgeVariant']> = {
	read: 'info-soft',
	write: 'success-soft',
	sensitive: 'danger-soft'
}

const RESOURCE_LABELS: Record<string, string> = {
	devices: 'Equipos y Activos',
	employees: 'Empleados',
	tickets: 'Mesa de Ayuda y Tickets',
	'ticket-catalog': 'Catálogo de Tickets',
	todos: 'Tareas y Pendientes',
	software: 'Software',
	'software-licenses': 'Licencias de Software',
	'software-assignments': 'Asignaciones de Software',
	'software-profiles': 'Perfiles de Software',
	manuals: 'Manuales (KB)',
	'known-errors': 'Errores Conocidos (KB)',
	imports: 'Importación Masiva',
	locations: 'Ubicaciones y Sedes',
	sites: 'Sitios',
	cities: 'Ciudades',
	regions: 'Regiones',
	states: 'Estados',
	'administrative-regions': 'Regiones Administrativas',
	'isp-links': 'Enlaces ISP',
	shipments: 'Envíos y Traslados',
	models: 'Modelos',
	brands: 'Marcas',
	categories: 'Categorías',
	'main-categories': 'Categorías Principales',
	processors: 'Procesadores',
	'operating-systems': 'Sistemas Operativos',
	'operating-system-arqs': 'Arquitecturas de S.O.',
	'memory-ram-types': 'Tipos de RAM',
	'hard-drive-types': 'Tipos de Disco',
	'hard-drive-capacities': 'Capacidades de Disco',
	'input-type': 'Tipos de Entrada',
	'migration-rules': 'Reglas de Migración',
	dashboard: 'Dashboards',
	history: 'Historial de Cambios',
	status: 'Estatus de Equipos',
	'operational-status': 'Estatus Operativo',
	'type-of-sites': 'Tipos de Sitio',
	users: 'Usuarios y Cuentas',
	roles: 'Roles',
	settings: 'Configuración del Sistema',
	'access-policies': 'Políticas de Acceso',
	'permission-groups': 'Grupos de Permisos',
	permissions: 'Permisos',
	admin: 'Administración',
	unidades: 'Unidades Organizativas',
	cargos: 'Cargos',
	departamentos: 'Departamentos',
	directivas: 'Directivas',
	vicepresidencias: 'Vicepresidencias',
	'vicepresidencia-ejecutivas': 'Vicepresidencias Ejecutivas',
	'centro-trabajos': 'Centros de Trabajo',
	'centro-costos': 'Centros de Costo'
}

interface ActionMeta {
	label: string
	level: PermissionLevel
	hint: string
}

const ACTION_META: Record<string, ActionMeta> = {
	'read-list': {
		label: 'Ver listado',
		level: 'read',
		hint: 'Muestra el módulo en el menú y permite consultar la tabla o lista.'
	},
	read: {
		label: 'Ver detalle',
		level: 'read',
		hint: 'Permite abrir un registro individual y consultar su información.'
	},
	'read-own': {
		label: 'Ver propios',
		level: 'read',
		hint: 'Permite consultar únicamente los registros propios del usuario.'
	},
	'read-portal': {
		label: 'Ver catálogo de portal',
		level: 'read',
		hint: 'Permite consultar opciones publicadas en el portal de autoservicio.'
	},
	'read-dashboard': {
		label: 'Ver dashboard',
		level: 'read',
		hint: 'Habilita la vista de métricas y gráficos del módulo.'
	},
	'read-ping-status': {
		label: 'Ver estado de conexión',
		level: 'read',
		hint: 'Permite consultar el estatus de conectividad (ping/uptime).'
	},
	'read-monitoring-dashboard': {
		label: 'Ver dashboard de monitoreo',
		level: 'read',
		hint: 'Habilita mapas y tableros de monitoreo en tiempo real.'
	},
	'read-monitoring-by-state-dashboard': {
		label: 'Ver monitoreo por estado',
		level: 'read',
		hint: 'Permite consultar el desglose de monitoreo por estado.'
	},
	'read-monitoring-by-location-dashboard': {
		label: 'Ver monitoreo por ubicación',
		level: 'read',
		hint: 'Permite consultar el monitoreo detallado por sede o ubicación.'
	},
	'read-computer-dashboard': {
		label: 'Ver dashboard de equipos',
		level: 'read',
		hint: 'Habilita las métricas del parque de computación.'
	},
	'read-monitor-dashboard': {
		label: 'Ver dashboard de monitores',
		level: 'read',
		hint: 'Habilita las métricas de monitores.'
	},
	'read-printer-dashboard': {
		label: 'Ver dashboard de impresoras',
		level: 'read',
		hint: 'Habilita las métricas de impresoras.'
	},
	'read-parts-dashboard': {
		label: 'Ver dashboard de partes',
		level: 'read',
		hint: 'Habilita las métricas de partes y piezas.'
	},
	'read-finantial-printer-dashboard': {
		label: 'Ver dashboard de impresoras financieras',
		level: 'read',
		hint: 'Habilita las métricas de impresoras financieras.'
	},
	'read-employee-dashboard': {
		label: 'Ver dashboard de empleados',
		level: 'read',
		hint: 'Habilita las métricas de personal.'
	},
	'read-hardware-evaluation-dashboard': {
		label: 'Ver evaluación de hardware',
		level: 'read',
		hint: 'Habilita el tablero de evaluación y migración de hardware.'
	},
	'hardware-evaluation-dashboard:download': {
		label: 'Descargar evaluación de hardware',
		level: 'read',
		hint: 'Permite exportar los resultados de evaluación de hardware.'
	},
	'read-allowed-domains': {
		label: 'Ver dominios permitidos',
		level: 'read',
		hint: 'Permite consultar la lista de dominios de correo permitidos.'
	},
	'read-aliases': {
		label: 'Ver alias de importación',
		level: 'read',
		hint: 'Permite consultar equivalencias de alias usadas en importación.'
	},
	download: {
		label: 'Descargar / Exportar',
		level: 'read',
		hint: 'Permite exportar reportes o descargar archivos del módulo.'
	},
	create: {
		label: 'Crear',
		level: 'write',
		hint: 'Permite registrar nuevos elementos.'
	},
	'create-team': {
		label: 'Crear para equipo',
		level: 'write',
		hint: 'Permite crear registros en la cola de una unidad o equipo.'
	},
	'create-bulk': {
		label: 'Carga masiva',
		level: 'write',
		hint: 'Permite generar múltiples registros por lote o archivo Excel.'
	},
	'create-on-behalf': {
		label: 'Crear por terceros',
		level: 'write',
		hint: 'Permite registrar solicitudes en nombre de otro empleado.'
	},
	'create-for-own-unit': {
		label: 'Crear para propia unidad',
		level: 'write',
		hint: 'Permite crear registros para la unidad del usuario.'
	},
	update: {
		label: 'Editar',
		level: 'write',
		hint: 'Permite modificar registros existentes.'
	},
	'edit-immutable-fields': {
		label: 'Editar campos protegidos',
		level: 'sensitive',
		hint: 'Permite modificar campos críticos o inmutables.'
	},
	delete: {
		label: 'Eliminar',
		level: 'sensitive',
		hint: 'Permite eliminar registros de forma definitiva o lógica.'
	},
	assign: {
		label: 'Asignar',
		level: 'write',
		hint: 'Permite asignar registros a usuarios o unidades.'
	},
	unassign: {
		label: 'Desasignar',
		level: 'write',
		hint: 'Permite retirar asignaciones existentes.'
	},
	apply: {
		label: 'Aplicar',
		level: 'write',
		hint: 'Permite aplicar cambios o perfiles sobre otros registros.'
	},
	claim: {
		label: 'Tomar / Reclamar',
		level: 'write',
		hint: 'Permite auto-asignarse registros disponibles en cola.'
	},
	redirect: {
		label: 'Redirigir',
		level: 'write',
		hint: 'Permite reasignar el ticket a otra unidad o clasificación.'
	},
	resolve: {
		label: 'Resolver',
		level: 'write',
		hint: 'Permite marcar un ticket como resuelto.'
	},
	close: {
		label: 'Cerrar',
		level: 'write',
		hint: 'Permite cerrar definitivamente un ticket.'
	},
	cancel: {
		label: 'Cancelar / Anular',
		level: 'sensitive',
		hint: 'Permite cancelar o anular registros.'
	},
	approve: {
		label: 'Aprobar / Rechazar',
		level: 'sensitive',
		hint: 'Permite aprobar o rechazar solicitudes pendientes.'
	},
	'comment-internal': {
		label: 'Notas internas',
		level: 'write',
		hint: 'Permite agregar comentarios visibles solo para el equipo de soporte.'
	},
	manage: {
		label: 'Administrar',
		level: 'sensitive',
		hint: 'Control completo de configuración del módulo.'
	},
	'manage-cross-unit': {
		label: 'Gestión entre unidades',
		level: 'sensitive',
		hint: 'Permite visualizar y operar registros de todas las unidades.'
	},
	'manage-aliases': {
		label: 'Gestionar alias',
		level: 'sensitive',
		hint: 'Permite crear o editar alias de importación masiva.'
	},
	publish: {
		label: 'Publicar',
		level: 'sensitive',
		hint: 'Permite publicar manuales para consulta general.'
	},
	verify: {
		label: 'Verificar',
		level: 'sensitive',
		hint: 'Permite marcar errores conocidos como verificados.'
	},
	preview: {
		label: 'Previsualizar importación',
		level: 'read',
		hint: 'Permite validar archivos antes de aplicar cambios reales.'
	},
	'reset-password': {
		label: 'Restablecer contraseña',
		level: 'sensitive',
		hint: 'Permite reiniciar la clave de acceso de otros usuarios.'
	},
	unlock: {
		label: 'Desbloquear cuenta',
		level: 'sensitive',
		hint: 'Permite desbloquear usuarios bloqueados por intentos fallidos.'
	},
	disable: {
		label: 'Deshabilitar cuenta',
		level: 'sensitive',
		hint: 'Permite suspender o desactivar el acceso de un usuario.'
	},
	reactivate: {
		label: 'Reactivar cuenta',
		level: 'sensitive',
		hint: 'Permite volver a activar usuarios suspendidos.'
	},
	'clear-cache': {
		label: 'Limpiar caché',
		level: 'sensitive',
		hint: 'Permite invalidar claves en Redis / caché del servidor.'
	},
	'run-jobs': {
		label: 'Ejecutar tareas del sistema',
		level: 'sensitive',
		hint: 'Permite disparar procesos automáticos como el evaluador de SLA.'
	}
}

function humanizeSlug(slug: string): string {
	return slug
		.split(/[-_:]+/)
		.filter(Boolean)
		.map(word => word.charAt(0).toUpperCase() + word.slice(1))
		.join(' ')
}

function inferLevelFromAction(action: string): PermissionLevel {
	if (
		action.startsWith('read') ||
		action === 'download' ||
		action === 'preview'
	) {
		return 'read'
	}
	if (
		action.includes('delete') ||
		action.includes('manage') ||
		action.includes('clear-cache') ||
		action.includes('reset-password') ||
		action.includes('disable') ||
		action.includes('unlock') ||
		action.includes('approve') ||
		action.includes('immutable') ||
		action.includes('run-jobs')
	) {
		return 'sensitive'
	}
	return 'write'
}

/**
 * Traduce una clave técnica de permiso (ej. `devices:read-list`) a metadatos
 * legibles en español (módulo, etiqueta, nivel de riesgo y guía rápida).
 */
export function describePermission(code: string): PermissionMeta {
	const separatorIndex = code.indexOf(':')
	const resource = separatorIndex >= 0 ? code.slice(0, separatorIndex) : 'general'
	const action = separatorIndex >= 0 ? code.slice(separatorIndex + 1) : code

	const moduleLabel = RESOURCE_LABELS[resource] ?? humanizeSlug(resource)
	const matchedAction = ACTION_META[action]

	const actionLabel = matchedAction?.label ?? humanizeSlug(action)
	const level = matchedAction?.level ?? inferLevelFromAction(action)
	const hint =
		matchedAction?.hint ??
		`Permite ejecutar "${actionLabel.toLowerCase()}" en ${moduleLabel.toLowerCase()}.`

	return {
		code,
		resource,
		action,
		moduleLabel,
		actionLabel,
		humanLabel: `${actionLabel} · ${moduleLabel}`,
		level,
		levelLabel: PERMISSION_LEVEL_LABELS[level],
		badgeVariant: LEVEL_BADGE_VARIANT[level],
		hint
	}
}

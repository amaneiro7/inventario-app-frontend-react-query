export type TourId = 'welcome' | 'devices-list' | 'todos' | 'software'

export interface TourStepDef {
	element?: string
	popover: {
		title: string
		description: string
		side?: 'top' | 'right' | 'bottom' | 'left'
		align?: 'start' | 'center' | 'end'
	}
}

export interface TourDefinition {
	id: TourId
	title: string
	description: string
	steps: TourStepDef[]
}

const WELCOME_TOUR_STORAGE_PREFIX = 'inventory-tour-welcome-seen:v1:'

const DEVICE_LIST_PATHS = [
	'/list/computer',
	'/list/monitor',
	'/list/printer',
	'/list/finantialprinter',
	'/list/parts'
] as const

export const TOUR_DEFINITIONS: Record<TourId, TourDefinition> = {
	welcome: {
		id: 'welcome',
		title: 'Recorrido general',
		description: 'Conoce la navegación principal, el buscador rápido y las ayudas.',
		steps: [
			{
				popover: {
					title: 'Bienvenido al Sistema de Inventario',
					description:
						'En menos de un minuto te mostramos dónde encontrar cada módulo, buscar equipos rápidamente y abrir guías contextuales.'
				}
			},
			{
				element: '[data-tour="sidebar"]',
				popover: {
					title: 'Navegación por módulos',
					description:
						'Desde esta barra lateral accedes a Activos, Organización, Software, To-Do, Base de Conocimiento y Configuración según tus permisos.',
					side: 'right',
					align: 'start'
				}
			},
			{
				element: '[data-tour="command-palette"]',
				popover: {
					title: 'Buscador rápido (Ctrl + K)',
					description:
						'Salta al instante a cualquier ruta, serial, equipo o usuario usando el teclado.',
					side: 'bottom',
					align: 'end'
				}
			},
			{
				element: '[data-tour="help-menu"]',
				popover: {
					title: 'Ayuda y guías interactivas',
					description:
						'Vuelve aquí en cualquier pantalla para iniciar un recorrido contextual o abrir los manuales de usuario.',
					side: 'bottom',
					align: 'end'
				}
			},
			{
				element: '[data-tour="user-menu"]',
				popover: {
					title: 'Perfil y sesión',
					description:
						'Consulta tu último acceso, entra a tu perfil, accede a la gestión de usuarios o cierra sesión de forma segura.',
					side: 'bottom',
					align: 'end'
				}
			}
		]
	},
	'devices-list': {
		id: 'devices-list',
		title: 'Lista de Equipos',
		description: 'Filtra, guarda vistas frecuentes y navega entre categorías.',
		steps: [
			{
				popover: {
					title: 'Gestión de listas de equipos',
					description:
						'Aquí puedes consultar, filtrar, exportar a Excel y ejecutar acciones masivas sobre el inventario permitido para tu perfil.'
				}
			},
			{
				element: '[data-tour="device-category-tabs"]',
				popover: {
					title: 'Categorías de dispositivos',
					description:
						'Cambia rápidamente entre Computación, Monitores, Impresoras, Impresoras Financieras y Partes.',
					side: 'bottom',
					align: 'start'
				}
			},
			{
				element: '[data-tour="saved-filters"]',
				popover: {
					title: 'Vistas y filtros guardados',
					description:
						'Cuando apliques filtros frecuentes, guárdalos aquí como vista rápida para reutilizarlos con un clic.',
					side: 'top',
					align: 'start'
				}
			},
			{
				element: '[data-tour="command-palette"]',
				popover: {
					title: 'Búsqueda global (Ctrl + K)',
					description:
						'También puedes buscar cualquier serial o navegar a un formulario sin salir de esta pantalla.',
					side: 'bottom',
					align: 'end'
				}
			}
		]
	},
	todos: {
		id: 'todos',
		title: 'Módulo To-Do',
		description: 'Tareas privadas, colas de equipo y lotes masivos.',
		steps: [
			{
				popover: {
					title: 'Gestión de Tareas (To-Do)',
					description:
						'Organiza pendientes privados cifrados, colas compartidas por Unidad y lotes masivos por equipos o Excel (máx. 300 tareas por lote).'
				}
			},
			{
				element: '[data-tour="todo-kpis"]',
				popover: {
					title: 'Indicadores rápidos',
					description:
						'Supervisa de un vistazo tus tareas accesibles, pendientes, cola de equipo y lotes creados.',
					side: 'bottom',
					align: 'start'
				}
			},
			{
				element: '[data-tour="todo-tabs"]',
				popover: {
					title: 'Tareas y Lotes Masivos',
					description:
						'Alterna entre la bandeja individual de tareas y el seguimiento de progreso de lotes masivos.',
					side: 'bottom',
					align: 'start'
				}
			},
			{
				element: '[data-tour="todo-actions"]',
				popover: {
					title: 'Crear tarea o lote masivo',
					description:
						'Genera una tarea puntual o lanza un lote para múltiples equipos (o importando un archivo .xlsx).',
					side: 'bottom',
					align: 'end'
				}
			},
			{
				element: '[data-tour="todo-filters"]',
				popover: {
					title: 'Filtros de bandeja',
					description:
						'Combina búsqueda por título con filtros de estado, visibilidad y prioridad para enfocarte en lo urgente.',
					side: 'bottom',
					align: 'start'
				}
			}
		]
	},
	software: {
		id: 'software',
		title: 'Módulo de Software',
		description: 'Catálogo, licencias, asignaciones y perfiles estándar.',
		steps: [
			{
				popover: {
					title: 'Gestión de Software y Licencias',
					description:
						'Controla el catálogo corporativo, los contratos de licencias, las asignaciones por equipo/empleado y los perfiles estándar.'
				}
			},
			{
				element: '[data-tour="software-kpis"]',
				popover: {
					title: 'Resumen general',
					description:
						'Visualiza el total de aplicaciones registradas, licencias controladas y asignaciones activas.',
					side: 'bottom',
					align: 'start'
				}
			},
			{
				element: '[data-tour="software-tabs"]',
				popover: {
					title: 'Secciones del módulo',
					description:
						'Navega entre Catálogo, Licencias, Asignaciones y Perfiles Estándar según los permisos de tu rol.',
					side: 'bottom',
					align: 'start'
				}
			},
			{
				element: '[data-tour="help-menu"]',
				popover: {
					title: 'Vuelve a ver esta guía',
					description:
						'Puedes repetir este recorrido o abrir los manuales del sistema desde el menú de ayuda cuando lo necesites.',
					side: 'bottom',
					align: 'end'
				}
			}
		]
	}
}

/**
 * Resuelve el tour contextual más apropiado para la ruta actual.
 */
export function resolveContextualTourId(pathname: string): TourId {
	const normalized = pathname.split('?')[0].replace(/\/+$/, '') || '/'
	if (normalized === '/todos' || normalized.startsWith('/todos/')) {
		return 'todos'
	}
	if (normalized === '/software' || normalized.startsWith('/software/')) {
		return 'software'
	}
	if (
		DEVICE_LIST_PATHS.some(
			prefix => normalized === prefix || normalized.startsWith(`${prefix}/`)
		)
	) {
		return 'devices-list'
	}
	return 'welcome'
}

/**
 * Filtra los pasos de un tour dejando únicamente los que no dependen de selector
 * o cuyo elemento objetivo está presente y visible en el DOM actual.
 */
export function filterAvailableTourSteps(
	steps: readonly TourStepDef[],
	querySelector: (selector: string) => Element | null = selector =>
		typeof document !== 'undefined' ? document.querySelector(selector) : null
): TourStepDef[] {
	return steps.filter(step => {
		if (!step.element) {
			return true
		}
		const target = querySelector(step.element)
		if (!target) {
			return false
		}
		if (
			typeof window !== 'undefined' &&
			typeof window.getComputedStyle === 'function' &&
			target instanceof HTMLElement
		) {
			const style = window.getComputedStyle(target)
			if (style.display === 'none' || style.visibility === 'hidden') {
				return false
			}
		}
		return true
	})
}

function getWelcomeStorageKey(userId?: string | null): string {
	return `${WELCOME_TOUR_STORAGE_PREFIX}${userId ?? 'anon'}`
}

export function hasSeenWelcomeTour(userId?: string | null): boolean {
	try {
		return localStorage.getItem(getWelcomeStorageKey(userId)) === 'true'
	} catch {
		return false
	}
}

export function markWelcomeTourSeen(userId?: string | null): void {
	try {
		localStorage.setItem(getWelcomeStorageKey(userId), 'true')
	} catch {
		// Ignorar errores de acceso a localStorage
	}
}

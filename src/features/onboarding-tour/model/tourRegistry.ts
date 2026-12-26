export type TourId =
	| 'welcome'
	| 'devices-list'
	| 'todos'
	| 'software'
	| 'organization'
	| 'location-explorer'
	| 'device-form'
	| 'knowledge-base'
	| 'history'
	| 'employees-list'
	| 'device-detail'
	| 'shipments-list'
	| 'locations-list'
	| 'catalogs'
	| 'monitoring'
	| 'audit'
	| 'employee-detail'
	| 'location-detail'
	| 'tickets-console'
	| 'portal-tickets'
	| 'ticket-create-form'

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
	},
	organization: {
		id: 'organization',
		title: 'Organigrama Empresarial',
		description: 'Explora unidades, cargos ordenados por jerarquía y personal asignado.',
		steps: [
			{
				popover: {
					title: 'Organigrama Empresarial',
					description:
						'Recorre la estructura jerárquica de unidades, identifica sus áreas dependientes y consulta al personal asignado.'
				}
			},
			{
				element: '[data-tour="org-tree"]',
				popover: {
					title: 'Árbol de unidades',
					description:
						'Busca por nombre o código, expande o contrae ramas y selecciona cualquier unidad para ver su ficha.',
					side: 'right',
					align: 'start'
				}
			},
			{
				element: '[data-tour="org-unit-detail"]',
				popover: {
					title: 'Detalle y filtro por cargo',
					description:
						'Consulta la cadena jerárquica, código interno y cargos asociados (ordenados de mayor a menor jerarquía). Haz clic en un cargo para filtrar al personal.',
					side: 'bottom',
					align: 'start'
				}
			},
			{
				element: '[data-tour="org-employees"]',
				popover: {
					title: 'Personal asignado',
					description:
						'Los empleados se ordenan priorizando jefaturas y coordinaciones. Desde aquí puedes abrir el detalle completo de cada empleado.',
					side: 'top',
					align: 'start'
				}
			}
		]
	},
	'location-explorer': {
		id: 'location-explorer',
		title: 'Explorador por Ubicaciones',
		description: 'Navega por sedes/ubicaciones y ubica equipos rápidamente.',
		steps: [
			{
				popover: {
					title: 'Explorador tipo System Center',
					description:
						'Localiza equipos por su ubicación geográfica o sede sin tener que armar filtros complejos.'
				}
			},
			{
				element: '[data-tour="location-tree"]',
				popover: {
					title: 'Jerarquía de ubicaciones',
					description:
						'Expande Región Administrativa, Estado, Ciudad, Sede y Ubicación. También puedes filtrar por nombre o tipo de sitio.',
					side: 'right',
					align: 'start'
				}
			},
			{
				element: '[data-tour="location-devices"]',
				popover: {
					title: 'Equipos de la ubicación',
					description:
						'Consulta los hostnames y seriales asignados al nodo seleccionado y abre el resumen o ficha del dispositivo.',
					side: 'left',
					align: 'start'
				}
			}
		]
	},
	'device-form': {
		id: 'device-form',
		title: 'Formulario de Equipos',
		description: 'Alta, edición, campos protegidos e historial de cambios.',
		steps: [
			{
				popover: {
					title: 'Registro y edición de equipos',
					description:
						'Completa los datos principales, características técnicas y relaciones con periféricos con validaciones automáticas.'
				}
			},
			{
				element: '[data-tour="device-form-tabs"]',
				popover: {
					title: 'Formulario e Historial',
					description:
						'Al editar un equipo existente puedes cambiar a la pestaña Historial para auditar quién modificó cada campo.',
					side: 'bottom',
					align: 'start'
				}
			},
			{
				element: '[data-tour="device-form-main"]',
				popover: {
					title: 'Datos del dispositivo',
					description:
						'Los campos críticos (serial, categoría, marca y modelo) pueden aparecer en solo lectura si tu rol no tiene permiso para alterarlos.',
					side: 'top',
					align: 'start'
				}
			}
		]
	},
	'knowledge-base': {
		id: 'knowledge-base',
		title: 'Base de Conocimiento',
		description: 'Manuales, guías de usuario y errores conocidos.',
		steps: [
			{
				popover: {
					title: 'Manuales y Errores Conocidos',
					description:
						'Centraliza procedimientos en Markdown/PDF y soluciones verificadas a fallas recurrentes.'
				}
			},
			{
				element: '[data-tour="kb-kpis"]',
				popover: {
					title: 'Indicadores de documentación',
					description:
						'Revisa rápidamente cuántos manuales y errores conocidos están disponibles para tu perfil.',
					side: 'bottom',
					align: 'start'
				}
			},
			{
				element: '[data-tour="kb-tabs"]',
				popover: {
					title: 'Secciones de consulta',
					description:
						'Alterna entre Manuales, Errores Conocidos y Resumen según tus permisos de lectura.',
					side: 'bottom',
					align: 'start'
				}
			}
		]
	},
	history: {
		id: 'history',
		title: 'Historial de Cambios',
		description: 'Audita eventos polimórficos por entidad, acción, usuario y fecha.',
		steps: [
			{
				popover: {
					title: 'Auditoría e Historial',
					description:
						'Consulta quién realizó cada creación, modificación, eliminación o asignación en los módulos autorizados para tu rol.'
				}
			},
			{
				element: '[data-tour="history-filters"]',
				popover: {
					title: 'Filtros por entidad y rango',
					description:
						'Filtra por tipo de entidad (incluyendo Tareas y Perfiles de Software), acción, equipo, empleado o fechas.',
					side: 'bottom',
					align: 'start'
				}
			},
			{
				element: '[data-tour="saved-filters"]',
				popover: {
					title: 'Vistas frecuentes',
					description:
						'Guarda tus combinaciones de auditoría más usadas para repetirlas en un clic.',
					side: 'top',
					align: 'start'
				}
			},
			{
				element: '[data-tour="history-table"]',
				popover: {
					title: 'Detalle de cambios',
					description:
						'Revisa los valores anteriores y nuevos enriquecidos con nombres legibles; los registros eliminados muestran su snapshot.',
					side: 'top',
					align: 'start'
				}
			}
		]
	},
	'employees-list': {
		id: 'employees-list',
		title: 'Lista de Empleados',
		description: 'Busca personal por unidad, cargo, ubicación o estatus laboral.',
		steps: [
			{
				popover: {
					title: 'Directorio de Empleados',
					description:
						'Consulta datos organizacionales, exporta listados a Excel y navega a las fichas de cada colaborador.'
				}
			},
			{
				element: '[data-tour="employee-filters"]',
				popover: {
					title: 'Filtros organizacionales',
					description:
						'Segmenta por unidad, cargo, ubicación, estatus activo/egresado o despliega el panel lateral para búsquedas por cédula y correo.',
					side: 'bottom',
					align: 'start'
				}
			},
			{
				element: '[data-tour="saved-filters"]',
				popover: {
					title: 'Vistas guardadas',
					description:
						'Conserva tus filtros habituales de personal para volver a ellos rápidamente.',
					side: 'top',
					align: 'start'
				}
			}
		]
	},
	'device-detail': {
		id: 'device-detail',
		title: 'Ficha de Equipo',
		description: 'Información técnica, software estándar y tareas vinculadas.',
		steps: [
			{
				popover: {
					title: 'Ficha integral del dispositivo',
					description:
						'Reúne hardware, asignación, ubicación, periféricos, cumplimiento de software, tareas pendientes e historial.'
				}
			},
			{
				element: '[data-tour="device-software-card"]',
				popover: {
					title: 'Software y perfiles estándar',
					description:
						'Verifica si el equipo cumple con los paquetes base o por cargo/categoría y aplica asignaciones faltantes.',
					side: 'left',
					align: 'start'
				}
			},
			{
				element: '[data-tour="entity-todos"]',
				popover: {
					title: 'Tareas vinculadas al equipo',
					description:
						'Consulta pendientes asociados a este dispositivo, toma tareas de cola o crea una nueva tarea preasociada.',
					side: 'top',
					align: 'start'
				}
			}
		]
	},
	'shipments-list': {
		id: 'shipments-list',
		title: 'Relaciones de Envío',
		description: 'Seguimiento logístico de guías, estatus y actas de entrega.',
		steps: [
			{
				popover: {
					title: 'Gestión de Envíos',
					description:
						'Supervisa traslados de equipos entre sedes y agencias, verifica estatus de entrega e imprime actas.'
				}
			},
			{
				element: '[data-tour="shipment-filters"]',
				popover: {
					title: 'Filtros de envío',
					description:
						'Busca por código de envío, estatus, destino, responsable o despliega el panel lateral para filtrar por motivo o serial.',
					side: 'bottom',
					align: 'start'
				}
			},
			{
				element: '[data-tour="saved-filters"]',
				popover: {
					title: 'Vistas guardadas',
					description:
						'Guarda tus filtros logísticos frecuentes para consultarlos con un clic.',
					side: 'top',
					align: 'start'
				}
			}
		]
	},
	'locations-list': {
		id: 'locations-list',
		title: 'Sitios y Ubicaciones',
		description: 'Catálogo de agencias, sedes administrativas, subredes e ISPs.',
		steps: [
			{
				popover: {
					title: 'Ubicaciones físicas',
					description:
						'Administra agencias y torres, revisa sus subredes/enlaces y entra a la ficha completa de cada sitio.'
				}
			},
			{
				element: '[data-tour="location-filters"]',
				popover: {
					title: 'Filtros geográficos',
					description:
						'Filtra por región administrativa, estado, ciudad, tipo de sitio o subred.',
					side: 'bottom',
					align: 'start'
				}
			},
			{
				element: '[data-tour="saved-filters"]',
				popover: {
					title: 'Vistas frecuentes',
					description:
						'Guarda combinaciones de búsqueda habituales para reutilizarlas rápidamente.',
					side: 'top',
					align: 'start'
				}
			}
		]
	},
	catalogs: {
		id: 'catalogs',
		title: 'Catálogos Maestros',
		description: 'Marcas, procesadores, sistemas operativos, cargos, unidades e ISPs.',
		steps: [
			{
				popover: {
					title: 'Catálogos del sistema',
					description:
						'Centraliza las tablas maestras que alimentan los formularios y filtros de inventario.'
				}
			},
			{
				element: '[data-tour="catalogs-tabs"]',
				popover: {
					title: 'Pestañas por catálogo',
					description:
						'Solo aparecen los catálogos para los que tu rol tiene permisos de lectura. Selecciona cualquiera para listar, crear o editar registros.',
					side: 'bottom',
					align: 'start'
				}
			}
		]
	},
	monitoring: {
		id: 'monitoring',
		title: 'Monitoreo en Tiempo Real',
		description: 'Conectividad, gráficos, mapa nacional y uptime global.',
		steps: [
			{
				popover: {
					title: 'Panel de Monitoreo',
					description:
						'Supervisa el estado en línea de ubicaciones o dispositivos y analiza el uptime acumulado.'
				}
			},
			{
				element: '[data-tour="monitoring-filters"]',
				popover: {
					title: 'Filtros de conectividad',
					description:
						'Segmenta por subred/IP, estatus, región, estado, ciudad o sede para acotar el monitoreo.',
					side: 'bottom',
					align: 'start'
				}
			},
			{
				element: '[data-tour="monitoring-tabs"]',
				popover: {
					title: 'Vistas disponibles',
					description:
						'Alterna entre Gráficos, Tabla detallada, Mapa interactivo y Uptime Global.',
					side: 'bottom',
					align: 'start'
				}
			}
		]
	},
	audit: {
		id: 'audit',
		title: 'Auditoría de Inventario',
		description: 'Detecta inconsistencias en estatus, asignaciones y seriales.',
		steps: [
			{
				popover: {
					title: 'Auditoría automatizada',
					description:
						'Cruza reglas de consistencia para identificar equipos asignados a empleados egresados, periféricos huérfanos o duplicados.'
				}
			},
			{
				element: '[data-tour="audit-kpis"]',
				popover: {
					title: 'Resumen por severidad',
					description:
						'Revisa rápidamente el tamaño de la muestra y cuántos hallazgos son de severidad alta, media o baja.',
					side: 'bottom',
					align: 'start'
				}
			},
			{
				element: '[data-tour="audit-findings"]',
				popover: {
					title: 'Filtros y exportación',
					description:
						'Filtra por regla o severidad, actualiza el análisis o exporta los hallazgos para su seguimiento.',
					side: 'top',
					align: 'start'
				}
			}
		]
	},
	'employee-detail': {
		id: 'employee-detail',
		title: 'Ficha de Empleado',
		description: 'Datos organizacionales, equipos asignados y tareas pendientes.',
		steps: [
			{
				popover: {
					title: 'Ficha integral del colaborador',
					description:
						'Consulta contacto, jerarquía organizacional, equipos bajo su cargo, tareas vinculadas e historial.'
				}
			},
			{
				element: '[data-tour="employee-devices"]',
				popover: {
					title: 'Equipos asignados',
					description:
						'Revisa los dispositivos actualmente asignados al empleado y salta a la ficha técnica de cada uno.',
					side: 'top',
					align: 'start'
				}
			},
			{
				element: '[data-tour="entity-todos"]',
				popover: {
					title: 'Tareas vinculadas al empleado',
					description:
						'Gestiona pendientes asociados a este usuario o crea una nueva tarea preasociada.',
					side: 'top',
					align: 'start'
				}
			}
		]
	},
	'location-detail': {
		id: 'location-detail',
		title: 'Ficha de Ubicación',
		description: 'Información geográfica, equipos, personal y tareas de la sede.',
		steps: [
			{
				popover: {
					title: 'Ficha integral de la ubicación',
					description:
						'Visualiza la información del sitio, enlaces ISP, inventario asignado, colaboradores y tareas locales.'
				}
			},
			{
				element: '[data-tour="location-detail-summary"]',
				popover: {
					title: 'Datos del sitio',
					description:
						'Revisa la jerarquía geográfica, clasificación y datos técnicos de la ubicación.',
					side: 'bottom',
					align: 'start'
				}
			},
			{
				element: '[data-tour="entity-todos"]',
				popover: {
					title: 'Tareas vinculadas a la ubicación',
					description:
						'Consulta o registra tareas operativas para esta sede o agencia.',
					side: 'top',
					align: 'start'
				}
			}
		]
	},
	'tickets-console': {
		id: 'tickets-console',
		title: 'Mesa de Ayuda y Tickets',
		description: 'Gestiona colas, SLA, aprobaciones, métricas y catálogo de servicios.',
		steps: [
			{
				popover: {
					title: 'Consola Multi-área de Tickets',
					description:
						'Desde aquí atiendes solicitudes de todas tus unidades, monitoreas tiempos SLA y administras el catálogo de servicios.'
				}
			},
			{
				element: '[data-tour="tickets-sections"]',
				popover: {
					title: 'Secciones principales',
					description:
						'Alterna entre la Consola de Tickets, el Dashboard SLA/CSAT/FCR y la Administración del Catálogo y Enrutamiento.',
					side: 'bottom',
					align: 'start'
				}
			},
			{
				element: '[data-tour="tickets-views"]',
				popover: {
					title: 'Bandejas y colas',
					description:
						'Filtra rápidamente por Cola de unidad, Asignados a mí, Aprobaciones pendientes, Todos o Mis solicitudes.',
					side: 'bottom',
					align: 'start'
				}
			},
			{
				element: '[data-tour="tickets-new-btn"]',
				popover: {
					title: 'Crear nuevo ticket',
					description:
						'Registra una solicitud en tu nombre o, si tienes permiso, en nombre de otro empleado.',
					side: 'bottom',
					align: 'end'
				}
			},
			{
				element: '[data-tour="tickets-filters"]',
				popover: {
					title: 'Filtros avanzados',
					description:
						'Combina búsqueda por código o solicitante con estado, prioridad, SLA, área, categoría, unidad y agente.',
					side: 'bottom',
					align: 'start'
				}
			},
			{
				element: '[data-tour="tickets-table"]',
				popover: {
					title: 'Detalle y acciones',
					description:
						'Haz clic en cualquier ticket para tomarlo, asignarlo, pausar/reanudar SLA, resolverlo, redirigirlo o anular y clonar.',
					side: 'top',
					align: 'center'
				}
			}
		]
	},
	'portal-tickets': {
		id: 'portal-tickets',
		title: 'Portal de Autoservicio',
		description: 'Crea solicitudes de soporte, sigue su estado y califica la atención.',
		steps: [
			{
				popover: {
					title: 'Bienvenido al Portal de Empleados',
					description:
						'Aquí puedes crear tus solicitudes de soporte, responder a los técnicos, confirmar el cierre y calificar la atención.'
				}
			},
			{
				element: '[data-tour="portal-tools"]',
				popover: {
					title: 'Herramientas corporativas',
					description:
						'Accede rápidamente a tu Firma Corporativa y al Calendario de Pagos.',
					side: 'bottom',
					align: 'end'
				}
			},
			{
				element: '[data-tour="portal-new-ticket"]',
				popover: {
					title: 'Nueva solicitud',
					description:
						'Pulsa aquí para elegir el tipo de solicitud en el catálogo de servicios y ver guías de autoservicio.',
					side: 'bottom',
					align: 'end'
				}
			},
			{
				element: '[data-tour="portal-filters"]',
				popover: {
					title: 'Seguimiento rápido',
					description:
						'Filtra por estado o busca por código TK-... para encontrar una solicitud en segundos.',
					side: 'bottom',
					align: 'start'
				}
			},
			{
				element: '[data-tour="portal-tickets-list"]',
				popover: {
					title: 'Tus solicitudes',
					description:
						'Haz clic en una solicitud para ver respuestas, adjuntar capturas, confirmar cierre o completar la encuesta CSAT.',
					side: 'top',
					align: 'center'
				}
			}
		]
	},
	'ticket-create-form': {
		id: 'ticket-create-form',
		title: 'Cómo crear una solicitud',
		description: 'Paso a paso para completar el formulario correctamente.',
		steps: [
			{
				element: '[data-tour="ticket-form-header"]',
				popover: {
					title: 'Formulario de nueva solicitud',
					description:
						'Te guiamos en cada paso para enviar tu ticket con toda la información necesaria desde el primer contacto.',
					side: 'bottom',
					align: 'center'
				}
			},
			{
				element: '[data-tour="ticket-form-catalog"]',
				popover: {
					title: '1. Elige el servicio adecuado',
					description:
						'Usa el buscador o las áreas para seleccionar la plantilla que mejor describa tu necesidad.',
					side: 'bottom',
					align: 'center'
				}
			},
			{
				element: '[data-tour="ticket-form-suggestions"]',
				popover: {
					title: '2. Revisa guías sugeridas',
					description:
						'Si la plantilla tiene manuales o errores conocidos, revísalos antes de enviar: podrías resolverlo de inmediato.',
					side: 'bottom',
					align: 'start'
				}
			},
			{
				element: '[data-tour="ticket-form-core"]',
				popover: {
					title: '3. Describe tu caso y contacto',
					description:
						'Tu teléfono o extensión se precarga desde tu ficha si está disponible y puedes editarlo cuando quieras.',
					side: 'top',
					align: 'start'
				}
			},
			{
				element: '[data-tour="ticket-form-assets"]',
				popover: {
					title: '4. Ubicación y equipo afectado',
					description:
						'Confirma o cambia la sede y selecciona el equipo involucrado cuando la plantilla lo requiera.',
					side: 'top',
					align: 'start'
				}
			},
			{
				element: '[data-tour="ticket-form-dynamic"]',
				popover: {
					title: '5. Datos adicionales de la plantilla',
					description:
						'Completa los campos específicos solicitados por el área responsable antes de enviar.',
					side: 'top',
					align: 'start'
				}
			},
			{
				element: '[data-tour="ticket-form-submit"]',
				popover: {
					title: '6. Envía tu solicitud',
					description:
						'Al guardar se generará tu código de seguimiento TK-... y se asignará automáticamente al equipo correspondiente.',
					side: 'top',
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
	if (normalized === '/organization' || normalized.startsWith('/organization/')) {
		return 'organization'
	}
	if (
		normalized === '/explorer/locations' ||
		normalized.startsWith('/explorer/locations/')
	) {
		return 'location-explorer'
	}
	if (normalized === '/form/device' || normalized.startsWith('/form/device/')) {
		return 'device-form'
	}
	if (normalized === '/knowledge-base' || normalized.startsWith('/knowledge-base/')) {
		return 'knowledge-base'
	}
	if (normalized === '/list/history' || normalized.startsWith('/list/history/')) {
		return 'history'
	}
	if (normalized === '/list/usuarios' || normalized.startsWith('/list/usuarios/')) {
		return 'employees-list'
	}
	if (normalized.startsWith('/device/')) {
		return 'device-detail'
	}
	if (normalized === '/list/shipment' || normalized.startsWith('/list/shipment/')) {
		return 'shipments-list'
	}
	if (normalized === '/list/location' || normalized.startsWith('/list/location/')) {
		return 'locations-list'
	}
	if (normalized === '/list/catalogs' || normalized.startsWith('/list/catalogs/')) {
		return 'catalogs'
	}
	if (
		normalized === '/monitoring/location' ||
		normalized.startsWith('/monitoring/location/') ||
		normalized === '/monitoring/device' ||
		normalized.startsWith('/monitoring/device/')
	) {
		return 'monitoring'
	}
	if (normalized === '/audit' || normalized.startsWith('/audit/')) {
		return 'audit'
	}
	if (normalized.startsWith('/employee/')) {
		return 'employee-detail'
	}
	if (normalized.startsWith('/location/')) {
		return 'location-detail'
	}
	if (normalized === '/tickets' || normalized.startsWith('/tickets/')) {
		return 'tickets-console'
	}
	if (normalized === '/portal' || normalized.startsWith('/portal/')) {
		return 'portal-tickets'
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

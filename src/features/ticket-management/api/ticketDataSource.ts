import {
	buildLookupMap,
	normalizeTickets,
	parseSharePointJsonText,
	parseSharePointPayload
} from '../model/ticketMapper'
import {
	type SharePointNamedEntity,
	type SharePointTicketRaw,
	type TicketRecord
} from '../model/ticketTypes'

export interface TicketSnapshotMeta {
	sourceType: 'sample' | 'json-file' | 'api'
	sourceLabel: string
	loadedAt: string
	rawCount: number
	usersCount: number
	groupsCount: number
	warning?: string
}

export interface TicketDatasetResult {
	tickets: TicketRecord[]
	meta: TicketSnapshotMeta
}

export interface TicketDataSource {
	loadTickets: () => Promise<TicketDatasetResult>
}

const SAMPLE_RAW_TICKETS: SharePointTicketRaw[] = [
	{
		Id: 108295,
		Title: 'wparedes',
		UsuarioId: 871,
		Nombre: 'Walkaren Paredes',
		Telefono: '0212 5975111',
		Zona: 'Torre BNC 5 de Julio',
		Prioridad: 'Normal',
		Status: 'Finalizado',
		Fecha: '2026-04-23T17:18:38Z',
		Fecha_x0020_Limite: '2026-04-24T17:18:38Z',
		FechaCulminacion: '2026-04-23T17:18:38Z',
		GroupsDepId: 3567,
		AsignadoId: 1422,
		EjecutadoId: 871,
		descripcion: 'Solicitud procesada en Control de Casos.',
		Comentarios: 'Procesado sin incidencias.'
	},
	{
		Id: 108294,
		Title: 'amaneiro',
		UsuarioId: 1422,
		Nombre: 'Andres Maneiro',
		Telefono: '0212 5550101',
		Zona: 'Torre BNC Rosal',
		Prioridad: 'Alta',
		Status: 'En Proceso',
		Fecha: '2026-12-18T09:15:00Z',
		Fecha_x0020_Limite: '2026-12-19T18:00:00Z',
		FechaCulminacion: null,
		GroupsDepId: 3576,
		AsignadoId: 1422,
		descripcion: '<p>Revisión de enlace de agencia y configuración de estación de trabajo.</p>',
		Comentarios: 'Pendiente verificación de equipo asignado.'
	},
	{
		Id: 108290,
		Title: 'apatino',
		UsuarioId: 2371,
		Nombre: 'Anggie Patiño',
		Telefono: '0212 5550199',
		Zona: 'Agencia Altamira',
		Prioridad: 'Urgente',
		Status: 'Pendiente',
		Fecha: '2026-12-19T14:30:00Z',
		Fecha_x0020_Limite: '2026-12-28T17:00:00Z',
		FechaCulminacion: null,
		GroupsDepId: 3576,
		AsignadoId: 2371,
		descripcion: 'Falla intermitente en impresora financiera de taquilla.',
		Comentarios: 'Asignado a guardia técnica.'
	}
]

const SAMPLE_USERS_MAP = buildLookupMap([
	{ Id: 1422, Title: 'Andres Eduardo Maneiro Antunez' },
	{ Id: 2371, Title: 'Anggie Chiquinquira Patiño Bracho' }
])

/**
 * Carga la muestra liviana de tickets para demostración inicial sin inflar el bundle de Vite.
 */
export function loadSampleTicketDataset(): TicketDatasetResult {
	return {
		tickets: normalizeTickets(SAMPLE_RAW_TICKETS, {
			usersMap: SAMPLE_USERS_MAP
		}),
		meta: {
			sourceType: 'sample',
			sourceLabel: 'Muestra local de demostración',
			loadedAt: new Date().toISOString(),
			rawCount: SAMPLE_RAW_TICKETS.length,
			usersCount: SAMPLE_USERS_MAP.size,
			groupsCount: 2
		}
	}
}

/**
 * Parsea textos JSON exportados desde SharePoint (`Items.json` + catálogos opcionales de usuarios/grupos).
 */
export function parseSnapshotFromTexts({
	itemsText,
	itemsFileName,
	usersText,
	usersTexts,
	groupsText,
	groupsTexts
}: {
	itemsText: string
	itemsFileName: string
	usersText?: string
	usersTexts?: string[]
	groupsText?: string
	groupsTexts?: string[]
}): TicketDatasetResult {
	const { items: rawItems, wasTruncated } = parseSharePointJsonText<SharePointTicketRaw>(itemsText)

	const allUserPayloads = [...(usersText ? [usersText] : []), ...(usersTexts ?? [])]
	const allGroupPayloads = [...(groupsText ? [groupsText] : []), ...(groupsTexts ?? [])]

	const users = allUserPayloads.flatMap(
		text => parseSharePointJsonText<SharePointNamedEntity>(text).items
	)
	const groups = allGroupPayloads.flatMap(
		text => parseSharePointJsonText<SharePointNamedEntity>(text).items
	)

	const usersMap = buildLookupMap(users)
	const groupsMap = buildLookupMap(groups)

	return {
		tickets: normalizeTickets(rawItems, { usersMap, groupsMap }),
		meta: {
			sourceType: 'json-file',
			sourceLabel: itemsFileName,
			loadedAt: new Date().toISOString(),
			rawCount: rawItems.length,
			usersCount: usersMap.size,
			groupsCount: groupsMap.size,
			warning: wasTruncated
				? `El archivo ${itemsFileName} estaba truncado al final; se recuperaron ${rawItems.length} casos completos y se omitió el fragmento incompleto.`
				: undefined
		}
	}
}

/**
 * Adaptador listo para conectar el futuro micro-backend de tickets.
 */
export function createApiTicketDataSource(
	endpointUrl: string,
	fetcher: typeof fetch = fetch
): TicketDataSource {
	return {
		async loadTickets(): Promise<TicketDatasetResult> {
			const response = await fetcher(endpointUrl, { credentials: 'include' })
			if (!response.ok) {
				throw new Error(`Error al consultar tickets (${response.status})`)
			}
			const json: unknown = await response.json()
			const rawItems = parseSharePointPayload<SharePointTicketRaw>(json)
			return {
				tickets: normalizeTickets(rawItems),
				meta: {
					sourceType: 'api',
					sourceLabel: endpointUrl,
					loadedAt: new Date().toISOString(),
					rawCount: rawItems.length,
					usersCount: 0,
					groupsCount: 0
				}
			}
		}
	}
}

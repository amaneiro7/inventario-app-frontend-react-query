import { type BadgeProps } from '@/shared/ui/Badge'
import {
	type SharePointNamedEntity,
	type SharePointTicketRaw,
	type TicketRecord
} from './ticketTypes'

const CLOSED_STATUSES = new Set(['finalizado', 'cerrado', 'anulado', 'resuelto'])
const HIGH_PRIORITY_LABELS = new Set(['alta', 'urgente', 'crítica', 'critica'])

const DEFAULT_GROUP_TITLES: Record<number, string> = {
	3567: 'Control de Casos (CAI)',
	3575: 'Seguridad',
	3576: 'Soporte',
	3595: 'Plataforma',
	3596: 'Perimetral',
	3597: 'AS400',
	3598: 'Compliance',
	3599: 'Servidores',
	3606: 'Telecomunicaciones',
	3609: 'Servicios Administrativos',
	3610: 'Servicios Bancarios',
	3611: 'Servicios Generales',
	3760: 'Seguridad de Acceso',
	3812: 'Control de Casos',
	3843: 'Master Soporte'
}

/**
 * Convierte contenido HTML proveniente de SharePoint en texto plano legible sin ejecutar markup.
 */
export function stripHtmlToText(value?: string | null): string {
	if (!value) return ''
	return value
		.replace(/<br\s*\/?>/gi, '\n')
		.replace(/<\/(p|div|li|tr)>/gi, '\n')
		.replace(/<[^>]+>/g, ' ')
		.replaceAll('&nbsp;', ' ')
		.replaceAll('&amp;', '&')
		.replaceAll('&lt;', '<')
		.replaceAll('&gt;', '>')
		.replaceAll('&quot;', '"')
		.replaceAll('&#39;', "'")
		.replace(/[ \t]+/g, ' ')
		.replace(/\n{3,}/g, '\n\n')
		.trim()
}

/**
 * Intenta recuperar un JSON de SharePoint truncado al final cerrando el arreglo `results`
 * después del último objeto completo válido.
 */
function tryParseTruncatedJsonArray(text: string): unknown | null {
	let arrayStart = -1
	const trimmed = text.trimStart()

	if (trimmed.startsWith('[')) {
		arrayStart = text.indexOf('[')
	} else {
		const resultsMatch = /"results"\s*:\s*\[/.exec(text)
		if (resultsMatch) {
			arrayStart = resultsMatch.index + resultsMatch[0].length - 1
		}
	}

	if (arrayStart === -1) return null

	let openBracesBeforeArray = 0
	let inString = false
	let escaped = false

	for (let i = 0; i < arrayStart; i++) {
		const ch = text[i]
		if (inString) {
			if (escaped) escaped = false
			else if (ch === '\\') escaped = true
			else if (ch === '"') inString = false
		} else if (ch === '"') {
			inString = true
		} else if (ch === '{') {
			openBracesBeforeArray++
		} else if (ch === '}') {
			openBracesBeforeArray = Math.max(0, openBracesBeforeArray - 1)
		}
	}

	let objectDepth = 0
	let lastCompletedObjectEnd = -1
	inString = false
	escaped = false

	for (let i = arrayStart + 1; i < text.length; i++) {
		const ch = text[i]
		if (inString) {
			if (escaped) escaped = false
			else if (ch === '\\') escaped = true
			else if (ch === '"') inString = false
		} else if (ch === '"') {
			inString = true
		} else if (ch === '{') {
			objectDepth++
		} else if (ch === '}') {
			objectDepth--
			if (objectDepth === 0) {
				lastCompletedObjectEnd = i
			} else if (objectDepth < 0) {
				break
			}
		}
	}

	if (lastCompletedObjectEnd === -1) return null

	const suffix = `]${'}'.repeat(openBracesBeforeArray)}`
	const candidate = `${text.slice(0, lastCompletedObjectEnd + 1)}${suffix}`
	return JSON.parse(candidate) as unknown
}

/**
 * Parsea un JSON eliminando BOM UTF-8 y recuperando snapshots truncados en el último elemento.
 */
export function parseSharePointJsonText<T>(rawText: string): {
	items: T[]
	wasTruncated: boolean
} {
	const cleanText = rawText.replace(/^\uFEFF/, '').trim()
	try {
		const parsed: unknown = JSON.parse(cleanText)
		return {
			items: parseSharePointPayload<T>(parsed),
			wasTruncated: false
		}
	} catch (originalError) {
		try {
			const recovered = tryParseTruncatedJsonArray(cleanText)
			if (recovered !== null) {
				return {
					items: parseSharePointPayload<T>(recovered),
					wasTruncated: true
				}
			}
		} catch {
			// Si tampoco pudo recuperarse, propagamos un mensaje claro del error original.
		}
		throw originalError
	}
}

/**
 * Extrae el arreglo de resultados desde formato SharePoint OData (`d.results`), `{ results }` o arreglo directo.
 */
export function parseSharePointPayload<T>(payload: unknown): T[] {
	if (Array.isArray(payload)) {
		return payload as T[]
	}
	if (payload && typeof payload === 'object') {
		const record = payload as Record<string, unknown>
		if (Array.isArray(record.results)) {
			return record.results as T[]
		}
		if (record.d && typeof record.d === 'object') {
			const nested = record.d as Record<string, unknown>
			if (Array.isArray(nested.results)) {
				return nested.results as T[]
			}
		}
	}
	throw new Error('Formato JSON no compatible con SharePoint OData o arreglo de tickets.')
}

/**
 * Construye un índice ID -> Nombre para usuarios o grupos de SharePoint.
 */
export function buildLookupMap(
	entries: readonly SharePointNamedEntity[]
): ReadonlyMap<number, string> {
	const map = new Map<number, string>()
	for (const entry of entries) {
		if (typeof entry.Id === 'number' && entry.Title) {
			map.set(entry.Id, entry.Title.trim())
		}
	}
	return map
}

function toIsoString(value?: string | Date | null): string | null {
	if (!value) return null
	const parsed = value instanceof Date ? value : new Date(value)
	if (Number.isNaN(parsed.getTime())) return null
	return parsed.toISOString()
}

function resolveUserLabel(
	id: number | null | undefined,
	usersMap: ReadonlyMap<number, string>,
	emptyLabel: string
): string {
	if (!id || id <= 0) return emptyLabel
	return usersMap.get(id) ?? `Usuario #${id}`
}

function resolveGroupLabel(
	id: number | null | undefined,
	groupsMap: ReadonlyMap<number, string>
): string {
	if (!id || id <= 0) return 'Sin grupo'
	return groupsMap.get(id) ?? DEFAULT_GROUP_TITLES[id] ?? `Grupo #${id}`
}

/**
 * Normaliza un registro crudo de SharePoint en un `TicketRecord` plano y seguro.
 */
export function normalizeTicket(
	raw: SharePointTicketRaw,
	options?: {
		usersMap?: ReadonlyMap<number, string>
		groupsMap?: ReadonlyMap<number, string>
		now?: Date
	}
): TicketRecord {
	const usersMap = options?.usersMap ?? new Map<number, string>()
	const groupsMap = options?.groupsMap ?? new Map<number, string>()
	const nowMs = (options?.now ?? new Date()).getTime()

	const id = Number(raw.Id ?? raw.ID ?? 0)
	const status = (raw.Status ?? 'Sin estatus').trim()
	const priority = (raw.Prioridad ?? 'Normal').trim()
	const isClosed = CLOSED_STATUSES.has(status.toLowerCase())

	const createdAt = toIsoString(raw.Fecha ?? raw.Created)
	const dueAt = toIsoString(raw.Fecha_x0020_Limite)
	const completedAt = toIsoString(raw.FechaCulminacion)

	let isOverdue = false
	if (dueAt) {
		const dueMs = new Date(dueAt).getTime()
		if (completedAt) {
			isOverdue = new Date(completedAt).getTime() > dueMs
		} else if (!isClosed) {
			isOverdue = nowMs > dueMs
		}
	}

	const createdById = typeof raw.UsuarioId === 'number' && raw.UsuarioId > 0 ? raw.UsuarioId : null
	const assignedToId =
		typeof raw.AsignadoId === 'number' && raw.AsignadoId > 0 ? raw.AsignadoId : null
	const executedById =
		typeof raw.EjecutadoId === 'number' && raw.EjecutadoId > 0 ? raw.EjecutadoId : null
	const groupId =
		typeof raw.GroupsDepId === 'number' && raw.GroupsDepId > 0 ? raw.GroupsDepId : null

	const parsedParent = Number(raw.ParentCod)
	const parentCode =
		raw.ParentCod !== null &&
		raw.ParentCod !== undefined &&
		raw.ParentCod !== '' &&
		!Number.isNaN(parsedParent) &&
		parsedParent > 0
			? parsedParent
			: null

	const caseTypeRaw = raw.TipoDeCaso || raw.Tipo_x0020_de_x0020_CasoId
	const caseTypeLabel = caseTypeRaw ? `Tipo #${caseTypeRaw}` : 'No especificado'

	return {
		id,
		title: (raw.Title ?? '').trim(),
		requesterName: (raw.Nombre ?? '').trim() || (raw.Title ?? '').trim() || `Caso #${id}`,
		requesterPhone: (raw.Telefono ?? '').trim(),
		requesterEmail: (raw.Correo ?? '').trim(),
		locationZone: (raw.Zona ?? '').trim() || 'Sin zona',
		createdById,
		createdByName: resolveUserLabel(createdById, usersMap, (raw.Title ?? '').trim() || 'Sistema'),
		assignedToId,
		assignedToName: resolveUserLabel(assignedToId, usersMap, 'Sin asignar'),
		executedById,
		executedByName: resolveUserLabel(executedById, usersMap, 'Pendiente'),
		groupId,
		groupName: resolveGroupLabel(groupId, groupsMap),
		caseTypeLabel,
		priority,
		status,
		isClosed,
		isOverdue,
		createdAt,
		dueAt,
		completedAt,
		description: stripHtmlToText(raw.descripcion),
		comments: stripHtmlToText(raw.Comentarios),
		observations: stripHtmlToText(raw.Observaciones),
		parentCode
	}
}

/**
 * Normaliza una colección de tickets y los ordena del más reciente al más antiguo.
 */
export function normalizeTickets(
	rawList: readonly SharePointTicketRaw[],
	options?: {
		usersMap?: ReadonlyMap<number, string>
		groupsMap?: ReadonlyMap<number, string>
		now?: Date
	}
): TicketRecord[] {
	return rawList
		.map(item => normalizeTicket(item, options))
		.sort((a, b) => b.id - a.id)
}

export function resolveTicketStatusVariant(status: string): NonNullable<BadgeProps['variant']> {
	const normalized = status.trim().toLowerCase()
	if (normalized === 'finalizado' || normalized === 'resuelto') return 'success-soft'
	if (normalized === 'anulado' || normalized === 'cerrado') return 'neutral'
	if (normalized.includes('pendiente') || normalized.includes('espera')) return 'warning-soft'
	return 'info-soft'
}

export function resolveTicketPriorityVariant(priority: string): NonNullable<BadgeProps['variant']> {
	const normalized = priority.trim().toLowerCase()
	if (HIGH_PRIORITY_LABELS.has(normalized)) return 'danger-soft'
	if (normalized === 'media') return 'warning-soft'
	return 'neutral'
}

export function formatTicketDate(value?: string | null): string {
	if (!value) return '—'
	const parsed = new Date(value)
	if (Number.isNaN(parsed.getTime())) return '—'
	return new Intl.DateTimeFormat('es-VE', {
		dateStyle: 'medium',
		timeStyle: 'short'
	}).format(parsed)
}

export type SavedFilterValue = string | number | boolean

export interface SavedFilterView {
	id: string
	scope: string
	routePath: string
	name: string
	filters: Record<string, SavedFilterValue>
	createdAt: string
}

const SAVED_FILTERS_STORAGE_KEY = 'inventory-saved-filter-views-v1'
const MAX_VIEWS_PER_SCOPE = 10

const IGNORED_QUERY_KEYS = new Set([
	'pageNumber',
	'pageSize',
	'orderBy',
	'orderType',
	'defaultQuery'
])

export function extractActiveFilters(
	query: Record<string, unknown>
): Record<string, SavedFilterValue> {
	const result: Record<string, SavedFilterValue> = {}
	for (const [key, value] of Object.entries(query)) {
		if (IGNORED_QUERY_KEYS.has(key)) continue
		if (value === undefined || value === null || value === '') continue
		if (typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean') {
			result[key] = value
		}
	}
	return result
}

const readAllFromStorage = (): SavedFilterView[] => {
	try {
		if (typeof localStorage === 'undefined') return []
		const raw = localStorage.getItem(SAVED_FILTERS_STORAGE_KEY)
		if (!raw) return []
		const parsed: unknown = JSON.parse(raw)
		if (!Array.isArray(parsed)) return []
		return parsed.filter(
			(item): item is SavedFilterView =>
				Boolean(item) &&
				typeof item === 'object' &&
				typeof (item as SavedFilterView).id === 'string' &&
				typeof (item as SavedFilterView).scope === 'string' &&
				typeof (item as SavedFilterView).routePath === 'string' &&
				typeof (item as SavedFilterView).name === 'string' &&
				Boolean((item as SavedFilterView).filters) &&
				typeof (item as SavedFilterView).filters === 'object'
		)
	} catch {
		return []
	}
}

const writeAllToStorage = (views: SavedFilterView[]): void => {
	try {
		if (typeof localStorage === 'undefined') return
		localStorage.setItem(SAVED_FILTERS_STORAGE_KEY, JSON.stringify(views))
	} catch {
		// Ignorar errores de acceso o cuota en localStorage
	}
}

export function readAllSavedFilterViews(): SavedFilterView[] {
	return readAllFromStorage()
}

export function readSavedFilterViews(scope: string): SavedFilterView[] {
	return readAllFromStorage().filter(view => view.scope === scope)
}

export function saveFilterView({
	scope,
	routePath,
	name,
	query
}: {
	scope: string
	routePath: string
	name: string
	query: Record<string, unknown>
}): SavedFilterView[] {
	const trimmedName = name.trim()
	if (!trimmedName) return readSavedFilterViews(scope)

	const activeFilters = extractActiveFilters(query)
	if (Object.keys(activeFilters).length === 0) {
		return readSavedFilterViews(scope)
	}

	const all = readAllFromStorage()
	const normalizedName = trimmedName.toLowerCase()
	const otherScopeViews = all.filter(view => view.scope !== scope)
	const sameScopeViews = all.filter(
		view => view.scope === scope && view.name.trim().toLowerCase() !== normalizedName
	)

	const nextView: SavedFilterView = {
		id: `${scope}-${Date.now()}`,
		scope,
		routePath,
		name: trimmedName,
		filters: activeFilters,
		createdAt: new Date().toISOString()
	}

	const updatedScopeViews = [nextView, ...sameScopeViews].slice(0, MAX_VIEWS_PER_SCOPE)
	writeAllToStorage([...updatedScopeViews, ...otherScopeViews])
	return updatedScopeViews
}

export function deleteSavedFilterView(scope: string, id: string): SavedFilterView[] {
	const all = readAllFromStorage()
	const nextAll = all.filter(view => !(view.scope === scope && view.id === id))
	writeAllToStorage(nextAll)
	return nextAll.filter(view => view.scope === scope)
}

export function buildSavedViewUrl(
	routePath: string,
	filters: Record<string, SavedFilterValue>
): string {
	const params = new URLSearchParams()
	for (const [key, value] of Object.entries(filters)) {
		if (value !== '' && value !== undefined && value !== null) {
			params.set(key, String(value))
		}
	}
	const queryString = params.toString()
	return queryString ? `${routePath}?${queryString}` : routePath
}

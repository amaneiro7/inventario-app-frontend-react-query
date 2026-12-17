export interface SelectableRow {
	id: string
}

/**
 * Toggles a single row inside a selection map indexed by row `id`.
 */
export function toggleSelectionItem<T extends SelectableRow>(
	selectedMap: ReadonlyMap<string, T>,
	item: T
): Map<string, T> {
	const next = new Map(selectedMap)
	if (next.has(item.id)) {
		next.delete(item.id)
	} else {
		next.set(item.id, item)
	}
	return next
}

/**
 * Toggles all items on the current page while preserving selections from other pages.
 */
export function toggleSelectionPage<T extends SelectableRow>(
	selectedMap: ReadonlyMap<string, T>,
	pageItems: readonly T[]
): Map<string, T> {
	if (pageItems.length === 0) {
		return new Map(selectedMap)
	}

	const next = new Map(selectedMap)
	const allSelected = pageItems.every(item => next.has(item.id))

	if (allSelected) {
		for (const item of pageItems) {
			next.delete(item.id)
		}
	} else {
		for (const item of pageItems) {
			next.set(item.id, item)
		}
	}

	return next
}

/**
 * Computes page-level selection flags for header checkbox state (checked / indeterminate).
 */
export function getPageSelectionState(
	selectedMap: ReadonlyMap<string, unknown>,
	pageIds: readonly string[]
): {
	allOnPageSelected: boolean
	someOnPageSelected: boolean
	selectedOnPageCount: number
} {
	if (pageIds.length === 0) {
		return {
			allOnPageSelected: false,
			someOnPageSelected: false,
			selectedOnPageCount: 0
		}
	}

	let selectedOnPageCount = 0
	for (const id of pageIds) {
		if (selectedMap.has(id)) {
			selectedOnPageCount += 1
		}
	}

	return {
		allOnPageSelected: selectedOnPageCount === pageIds.length,
		someOnPageSelected: selectedOnPageCount > 0,
		selectedOnPageCount
	}
}

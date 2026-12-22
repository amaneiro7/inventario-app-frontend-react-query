import { useCallback, useMemo, useState } from 'react'

export interface TableColumnVisibilityOption {
	id: string
	label: string
	alwaysVisible?: boolean
}

const readHiddenColumns = (storageKey: string): string[] => {
	try {
		if (typeof localStorage === 'undefined') return []
		const raw = localStorage.getItem(storageKey)
		if (!raw) return []
		const parsed: unknown = JSON.parse(raw)
		if (!Array.isArray(parsed)) return []
		return parsed.filter((id): id is string => typeof id === 'string')
	} catch {
		return []
	}
}

const writeHiddenColumns = (storageKey: string, hiddenIds: string[]): void => {
	try {
		if (typeof localStorage === 'undefined') return
		if (hiddenIds.length === 0) {
			localStorage.removeItem(storageKey)
		} else {
			localStorage.setItem(storageKey, JSON.stringify(hiddenIds))
		}
	} catch {
		// Ignorar errores de acceso a localStorage
	}
}

/**
 * Gestiona y persiste en `localStorage` la visibilidad de columnas de una tabla.
 */
export function useTableColumnVisibility<T extends TableColumnVisibilityOption>({
	storageKey,
	columns
}: {
	storageKey: string
	columns: readonly T[]
}) {
	const fullKey = `table-columns:${storageKey}`
	const [hiddenIds, setHiddenIds] = useState<string[]>(() => readHiddenColumns(fullKey))

	const lockedIds = useMemo(
		() => new Set(columns.filter(col => col.alwaysVisible).map(col => col.id)),
		[columns]
	)

	const hiddenSet = useMemo(
		() => new Set(hiddenIds.filter(id => !lockedIds.has(id))),
		[hiddenIds, lockedIds]
	)

	const isColumnVisible = useCallback((id: string) => !hiddenSet.has(id), [hiddenSet])

	const toggleColumn = useCallback(
		(id: string) => {
			if (lockedIds.has(id)) return
			setHiddenIds(prev => {
				const exists = prev.includes(id)
				const next = exists ? prev.filter(item => item !== id) : [...prev, id]
				writeHiddenColumns(fullKey, next)
				return next
			})
		},
		[fullKey, lockedIds]
	)

	const resetColumns = useCallback(() => {
		writeHiddenColumns(fullKey, [])
		setHiddenIds([])
	}, [fullKey])

	return {
		columns,
		isColumnVisible,
		toggleColumn,
		resetColumns,
		hiddenCount: hiddenSet.size
	}
}

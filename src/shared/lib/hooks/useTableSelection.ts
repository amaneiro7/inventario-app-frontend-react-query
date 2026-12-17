import { useCallback, useMemo, useState } from 'react'
import {
	getPageSelectionState,
	type SelectableRow,
	toggleSelectionItem,
	toggleSelectionPage
} from '../table/tableSelection'

/**
 * Manages cross-page row selection in tables while keeping page-level toggle helpers.
 */
export function useTableSelection<T extends SelectableRow>(pageItems: readonly T[] = []) {
	const [selectedMap, setSelectedMap] = useState<Map<string, T>>(() => new Map())

	const pageIds = useMemo(() => pageItems.map(item => item.id), [pageItems])

	const { allOnPageSelected, someOnPageSelected, selectedOnPageCount } = useMemo(
		() => getPageSelectionState(selectedMap, pageIds),
		[selectedMap, pageIds]
	)

	const selectedIds = useMemo(() => Array.from(selectedMap.keys()), [selectedMap])
	const selectedItems = useMemo(() => Array.from(selectedMap.values()), [selectedMap])
	const selectedCount = selectedMap.size

	const isSelected = useCallback((id: string) => selectedMap.has(id), [selectedMap])

	const toggleItem = useCallback((item: T) => {
		setSelectedMap(prev => toggleSelectionItem(prev, item))
	}, [])

	const toggleAllOnPage = useCallback(() => {
		setSelectedMap(prev => toggleSelectionPage(prev, pageItems))
	}, [pageItems])

	const clearSelection = useCallback(() => {
		setSelectedMap(new Map())
	}, [])

	return {
		selectedIds,
		selectedItems,
		selectedCount,
		selectedOnPageCount,
		allOnPageSelected,
		someOnPageSelected,
		isSelected,
		toggleItem,
		toggleAllOnPage,
		clearSelection
	}
}

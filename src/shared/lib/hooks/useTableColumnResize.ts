import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
	clampColumnWidth,
	DEFAULT_MAX_COLUMN_WIDTH,
	DEFAULT_MIN_COLUMN_WIDTH,
	hasCustomColumnWidths,
	mergeStoredColumnWidths
} from '../table/columnResize'

interface UseTableColumnResizeOptions<K extends string> {
	storageKey: string
	defaultWidths: Readonly<Record<K, number>>
	minWidth?: number
	maxWidth?: number
}

interface ActiveDragState {
	cleanup: () => void
}

function readStoredWidths<K extends string>(
	storageKey: string,
	defaultWidths: Readonly<Record<K, number>>,
	minWidth: number,
	maxWidth: number
): Record<K, number> {
	if (typeof window === 'undefined') {
		return { ...defaultWidths }
	}
	try {
		const raw = window.localStorage.getItem(storageKey)
		if (!raw) {
			return { ...defaultWidths }
		}
		const parsed: unknown = JSON.parse(raw)
		return mergeStoredColumnWidths(defaultWidths, parsed, minWidth, maxWidth)
	} catch {
		return { ...defaultWidths }
	}
}

/**
 * Manages Excel-like column widths with pointer dragging, keyboard nudging,
 * double-click reset, and `localStorage` persistence.
 */
export function useTableColumnResize<K extends string>({
	storageKey,
	defaultWidths,
	minWidth = DEFAULT_MIN_COLUMN_WIDTH,
	maxWidth = DEFAULT_MAX_COLUMN_WIDTH
}: UseTableColumnResizeOptions<K>) {
	const [widths, setWidths] = useState<Record<K, number>>(() =>
		readStoredWidths(storageKey, defaultWidths, minWidth, maxWidth)
	)
	const [resizingColumn, setResizingColumn] = useState<K | null>(null)

	const widthsRef = useRef(widths)

	useEffect(() => {
		widthsRef.current = widths
	}, [widths])

	const lastResizeEndAtRef = useRef<number>(0)
	const activeDragRef = useRef<ActiveDragState | null>(null)

	const persistWidths = useCallback(
		(nextWidths: Readonly<Record<K, number>>) => {
			if (typeof window === 'undefined') return
			try {
				window.localStorage.setItem(storageKey, JSON.stringify(nextWidths))
			} catch {
				// Ignore storage quota or privacy mode failures
			}
		},
		[storageKey]
	)

	useEffect(() => {
		return () => {
			activeDragRef.current?.cleanup()
		}
	}, [])

	const startResize = useCallback(
		(column: K, event: React.PointerEvent<HTMLElement>) => {
			event.preventDefault()
			event.stopPropagation()

			activeDragRef.current?.cleanup()

			const startX = event.clientX
			const startWidth = widthsRef.current[column] ?? defaultWidths[column]
			const previousCursor = document.body.style.cursor
			const previousUserSelect = document.body.style.userSelect

			let frameId: number | null = null
			let pendingWidth = startWidth

			setResizingColumn(column)
			document.body.style.cursor = 'col-resize'
			document.body.style.userSelect = 'none'

			const applyWidth = (nextWidth: number) => {
				setWidths(prev => {
					if (prev[column] === nextWidth) {
						return prev
					}
					const updated = { ...prev, [column]: nextWidth }
					widthsRef.current = updated
					return updated
				})
			}

			const handlePointerMove = (moveEvent: PointerEvent) => {
				const delta = moveEvent.clientX - startX
				pendingWidth = clampColumnWidth(startWidth + delta, minWidth, maxWidth)

				if (frameId !== null) return
				frameId = window.requestAnimationFrame(() => {
					frameId = null
					applyWidth(pendingWidth)
				})
			}

			const cleanup = (shouldPersist = false) => {
				if (frameId !== null) {
					window.cancelAnimationFrame(frameId)
					frameId = null
					if (shouldPersist) {
						applyWidth(pendingWidth)
					}
				}
				window.removeEventListener('pointermove', handlePointerMove)
				window.removeEventListener('pointerup', handlePointerEnd)
				window.removeEventListener('pointercancel', handlePointerEnd)
				document.body.style.cursor = previousCursor
				document.body.style.userSelect = previousUserSelect
				activeDragRef.current = null
				setResizingColumn(null)
				if (shouldPersist) {
					lastResizeEndAtRef.current = Date.now()
					persistWidths(widthsRef.current)
				}
			}

			const handlePointerEnd = () => {
				cleanup(true)
			}

			activeDragRef.current = { cleanup: () => cleanup(false) }

			window.addEventListener('pointermove', handlePointerMove)
			window.addEventListener('pointerup', handlePointerEnd)
			window.addEventListener('pointercancel', handlePointerEnd)
		},
		[defaultWidths, maxWidth, minWidth, persistWidths]
	)

	const nudgeColumnWidth = useCallback(
		(column: K, deltaPx: number) => {
			setWidths(prev => {
				const currentWidth = prev[column] ?? defaultWidths[column]
				const nextWidth = clampColumnWidth(currentWidth + deltaPx, minWidth, maxWidth)
				if (nextWidth === currentWidth) {
					return prev
				}
				const updated = { ...prev, [column]: nextWidth }
				widthsRef.current = updated
				persistWidths(updated)
				return updated
			})
		},
		[defaultWidths, maxWidth, minWidth, persistWidths]
	)

	const resetColumnWidth = useCallback(
		(column: K) => {
			const defaultWidth = defaultWidths[column]
			setWidths(prev => {
				if (prev[column] === defaultWidth) {
					return prev
				}
				const updated = { ...prev, [column]: defaultWidth }
				widthsRef.current = updated
				persistWidths(updated)
				return updated
			})
		},
		[defaultWidths, persistWidths]
	)

	const autoFitColumnWidth = useCallback(
		(column: K, measuredWidth: number) => {
			const fitted = clampColumnWidth(measuredWidth, minWidth, maxWidth)
			setWidths(prev => {
				const currentWidth = prev[column] ?? defaultWidths[column]
				const nextWidth =
					Math.abs(currentWidth - fitted) <= 2 ? defaultWidths[column] : fitted
				if (nextWidth === currentWidth) {
					return prev
				}
				const updated = { ...prev, [column]: nextWidth }
				widthsRef.current = updated
				persistWidths(updated)
				return updated
			})
		},
		[defaultWidths, maxWidth, minWidth, persistWidths]
	)

	const resetAllWidths = useCallback(() => {
		const reset = { ...defaultWidths }
		widthsRef.current = reset
		setWidths(reset)
		if (typeof window !== 'undefined') {
			try {
				window.localStorage.removeItem(storageKey)
			} catch {
				// Ignore storage errors
			}
		}
	}, [defaultWidths, storageKey])

	const shouldIgnoreHeaderClick = useCallback(() => {
		return Date.now() - lastResizeEndAtRef.current < 200
	}, [])

	const customWidthsActive = useMemo(
		() => hasCustomColumnWidths(widths, defaultWidths),
		[widths, defaultWidths]
	)

	const getResizeProps = useCallback(
		(column: K, label: string) => ({
			resizable: true as const,
			width: widths[column],
			isResizing: resizingColumn === column,
			onResizeStart: (event: React.PointerEvent<HTMLButtonElement>) =>
				startResize(column, event),
			onResizeNudge: (deltaPx: number) => nudgeColumnWidth(column, deltaPx),
			onResizeReset: () => resetColumnWidth(column),
			onResizeAutoFit: (measuredWidth: number) => autoFitColumnWidth(column, measuredWidth),
			shouldIgnoreSortClick: shouldIgnoreHeaderClick,
			resizeLabel: `Redimensionar columna ${label}`
		}),
		[
			widths,
			resizingColumn,
			startResize,
			nudgeColumnWidth,
			resetColumnWidth,
			autoFitColumnWidth,
			shouldIgnoreHeaderClick
		]
	)

	return {
		widths,
		resizingColumn,
		hasCustomWidths: customWidthsActive,
		startResize,
		nudgeColumnWidth,
		resetColumnWidth,
		autoFitColumnWidth,
		resetAllWidths,
		shouldIgnoreHeaderClick,
		getResizeProps
	}
}

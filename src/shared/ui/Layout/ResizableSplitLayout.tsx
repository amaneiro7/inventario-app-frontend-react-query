import { memo, useCallback, useEffect, useRef, useState } from 'react'
import { cn } from '@/shared/lib/utils'

interface ResizableSplitLayoutProps {
	storageKey: string
	defaultLeftWidth?: number
	minLeftWidth?: number
	maxLeftWidth?: number
	separatorLabel?: string
	left: React.ReactNode
	right: React.ReactNode
	className?: string
}

function clampWidth(width: number, min: number, max: number): number {
	return Math.min(max, Math.max(min, Math.round(width)))
}

function readStoredWidth(storageKey: string, fallback: number, min: number, max: number): number {
	if (typeof window === 'undefined') return fallback
	try {
		const raw = window.localStorage.getItem(storageKey)
		if (!raw) return fallback
		const parsed = Number(raw)
		return Number.isFinite(parsed) ? clampWidth(parsed, min, max) : fallback
	} catch {
		return fallback
	}
}

/**
 * Disposición de 2 columnas con divisor vertical redimensionable en desktop (`lg+`).
 * En pantallas pequeñas se apila automáticamente en una sola columna.
 */
export const ResizableSplitLayout = memo(
	({
		storageKey,
		defaultLeftWidth = 340,
		minLeftWidth = 260,
		maxLeftWidth = 680,
		separatorLabel = 'Redimensionar panel lateral',
		left,
		right,
		className
	}: ResizableSplitLayoutProps) => {
		const [leftWidth, setLeftWidth] = useState(() =>
			readStoredWidth(storageKey, defaultLeftWidth, minLeftWidth, maxLeftWidth)
		)
		const [isDragging, setIsDragging] = useState(false)
		const cleanupDragRef = useRef<(() => void) | null>(null)
		const widthRef = useRef(leftWidth)

		useEffect(() => {
			widthRef.current = leftWidth
		}, [leftWidth])

		useEffect(() => {
			return () => {
				cleanupDragRef.current?.()
			}
		}, [])

		const persistWidth = useCallback(
			(nextWidth: number) => {
				if (typeof window === 'undefined') return
				try {
					window.localStorage.setItem(storageKey, String(nextWidth))
				} catch {
					// Ignorar errores de almacenamiento
				}
			},
			[storageKey]
		)

		const updateAndPersist = useCallback(
			(nextWidth: number) => {
				const clamped = clampWidth(nextWidth, minLeftWidth, maxLeftWidth)
				setLeftWidth(clamped)
				persistWidth(clamped)
			},
			[minLeftWidth, maxLeftWidth, persistWidth]
		)

		const handlePointerDown = useCallback(
			(event: React.PointerEvent<HTMLButtonElement>) => {
				if (event.button !== 0) return
				event.preventDefault()
				cleanupDragRef.current?.()

				const startX = event.clientX
				const startWidth = widthRef.current
				setIsDragging(true)

				const previousCursor = document.body.style.cursor
				const previousSelect = document.body.style.userSelect
				document.body.style.cursor = 'col-resize'
				document.body.style.userSelect = 'none'

				const handlePointerMove = (moveEvent: PointerEvent) => {
					const delta = moveEvent.clientX - startX
					setLeftWidth(clampWidth(startWidth + delta, minLeftWidth, maxLeftWidth))
				}

				const cleanup = () => {
					window.removeEventListener('pointermove', handlePointerMove)
					window.removeEventListener('pointerup', handlePointerUp)
					window.removeEventListener('pointercancel', handlePointerUp)
					document.body.style.cursor = previousCursor
					document.body.style.userSelect = previousSelect
					cleanupDragRef.current = null
				}

				const handlePointerUp = () => {
					cleanup()
					setIsDragging(false)
					persistWidth(widthRef.current)
				}

				cleanupDragRef.current = cleanup
				window.addEventListener('pointermove', handlePointerMove)
				window.addEventListener('pointerup', handlePointerUp)
				window.addEventListener('pointercancel', handlePointerUp)
			},
			[minLeftWidth, maxLeftWidth, persistWidth]
		)

		const handleKeyDown = useCallback(
			(event: React.KeyboardEvent<HTMLButtonElement>) => {
				const step = event.shiftKey ? 32 : 16
				if (event.key === 'ArrowLeft') {
					event.preventDefault()
					updateAndPersist(widthRef.current - step)
				} else if (event.key === 'ArrowRight') {
					event.preventDefault()
					updateAndPersist(widthRef.current + step)
				} else if (event.key === 'Home') {
					event.preventDefault()
					updateAndPersist(minLeftWidth)
				} else if (event.key === 'End') {
					event.preventDefault()
					updateAndPersist(maxLeftWidth)
				}
			},
			[minLeftWidth, maxLeftWidth, updateAndPersist]
		)

		return (
			<div
				style={{ '--split-left-width': `${leftWidth}px` } as React.CSSProperties}
				className={cn(
					'grid grid-cols-1 gap-4 lg:grid-cols-[var(--split-left-width)_12px_minmax(0,1fr)] lg:gap-0',
					className
				)}
			>
				<div className="min-w-0 lg:pr-1">{left}</div>

				<button
					type="button"
					aria-label={separatorLabel}
					title="Arrastra para redimensionar o haz doble clic para restablecer"
					onPointerDown={handlePointerDown}
					onDoubleClick={() => updateAndPersist(defaultLeftWidth)}
					onKeyDown={handleKeyDown}
					className="group focus-visible:ring-azul-500 hidden h-full w-full cursor-col-resize items-stretch justify-center rounded border-0 bg-transparent p-0 focus-visible:ring-2 focus-visible:outline-none lg:flex"
				>
					<span
						aria-hidden="true"
						className={cn(
							'my-2 w-1 rounded-full transition-colors',
							isDragging
								? 'bg-azul dark:bg-azul-400'
								: 'bg-border/70 group-hover:bg-azul/60 dark:group-hover:bg-azul-400/60'
						)}
					/>
				</button>

				<div className="min-w-0 lg:pl-1">{right}</div>
			</div>
		)
	}
)

ResizableSplitLayout.displayName = 'ResizableSplitLayout'

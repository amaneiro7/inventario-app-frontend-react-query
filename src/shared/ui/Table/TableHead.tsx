import { forwardRef } from 'react'
import { cn } from '@/shared/lib/utils'
import { TableIcon } from '@/shared/ui/icon/TableIcon'
import { type OrderBy } from '@/entities/shared/domain/criteria/OrderBy'
import { type OrderType, OrderTypes } from '@/entities/shared/domain/criteria/OrderType'
import { type Primitives } from '@/entities/shared/domain/value-objects/Primitives'

const TableHeadSize = {
	xxSmall: 'w-8' /* 32px */,
	xSmall: 'w-20' /* 80px */,
	small: 'w-28' /* 112px */,
	medium: 'w-36' /* 144px */,
	large: 'w-44' /* 176px */,
	xLarge: 'w-52' /* 224px */,
	xxLarge: 'w-64' /* 256px */,
	auto: 'w-auto' /* 224px */
} as const
type BaseProps = React.ThHTMLAttributes<HTMLTableCellElement> & {
	size: keyof typeof TableHeadSize
	isTab?: boolean
	stickyRight?: boolean
	width?: number
	resizable?: boolean
	isResizing?: boolean
	onResizeStart?: (event: React.PointerEvent<HTMLButtonElement>) => void
	onResizeNudge?: (deltaPx: number) => void
	onResizeReset?: () => void
	onResizeAutoFit?: (measuredWidth: number) => void
	resizeLabel?: string
	shouldIgnoreSortClick?: () => boolean
}

type SortableProps = {
	handleSort: (field: string) => Promise<void>
	orderByField: string
	orderBy?: Primitives<OrderBy>
	orderType?: Primitives<OrderType>
}

type NonSortableProps = {
	handleSort?: never
	orderByField?: never
	orderBy?: never
	orderType?: never
}

type Props = BaseProps & (SortableProps | NonSortableProps)

export const TableHead = forwardRef<HTMLTableCellElement, Props>(
	(
		{
			className,
			size,
			children,
			orderByField,
			handleSort,
			isTab = false,
			stickyRight = false,
			orderBy,
			orderType,
			width,
			resizable = false,
			isResizing = false,
			onResizeStart,
			onResizeNudge,
			onResizeReset,
			onResizeAutoFit,
			resizeLabel,
			shouldIgnoreSortClick,
			style,
			...props
		},
		ref
	) => {
		const IconClasses =
			'group-hover/th:text-azul-500 inline-block aspect-square h-3 w-3 shrink-0 stroke-2 text-inherit opacity-30 transition-transform duration-300 group-hover/th:opacity-100 data-[active=true]:opacity-100 data-[direction=down]:rotate-180'

		const ariaSort: React.AriaAttributes['aria-sort'] =
			orderType === OrderTypes.ASC
				? 'ascending'
				: orderType === OrderTypes.DESC
					? 'descending'
					: undefined

		const resolvedStyle =
			width !== undefined
				? { ...style, width: `${width}px`, minWidth: `${width}px`, maxWidth: `${width}px` }
				: style

		const sortIcons = handleSort ? (
			<div className="ml-1 inline-flex shrink-0 items-center">
				<TableIcon
					aria-hidden
					focusable="false"
					role="presentation"
					data-active={orderBy === orderByField && orderType !== OrderTypes.DESC}
					data-direction="up"
					className={IconClasses}
				/>
				<TableIcon
					aria-hidden
					focusable="false"
					role="presentation"
					data-active={orderBy === orderByField && orderType === OrderTypes.DESC}
					data-direction="down"
					className={IconClasses}
				/>
			</div>
		) : null

		const handleResizeKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>) => {
			if (event.key === 'ArrowRight') {
				event.preventDefault()
				event.stopPropagation()
				onResizeNudge?.(16)
			} else if (event.key === 'ArrowLeft') {
				event.preventDefault()
				event.stopPropagation()
				onResizeNudge?.(-16)
			} else if (event.key === 'Enter' || event.key === '0') {
				event.preventDefault()
				event.stopPropagation()
				onResizeReset?.()
			}
		}

		const handleResizeDoubleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
			event.stopPropagation()
			const thElement = event.currentTarget.closest('th')
			const tableElement = thElement?.closest('table')
			if (!thElement || !tableElement || !onResizeAutoFit) {
				onResizeReset?.()
				return
			}

			const columnIndex = thElement.cellIndex
			let maxContentWidth = thElement.scrollWidth

			const bodyRows = tableElement.tBodies[0]?.rows
			if (bodyRows) {
				for (const row of Array.from(bodyRows)) {
					if (row.dataset.tableOverlay === 'true') continue
					const cell = row.cells[columnIndex]
					if (!cell || cell.colSpan > 1 || cell.dataset.tableOverlay === 'true') {
						continue
					}
					maxContentWidth = Math.max(maxContentWidth, cell.scrollWidth)
				}
			}

			onResizeAutoFit(maxContentWidth + 16)
		}

		return (
			<th
				data-sortable={handleSort ? 'true' : 'false'}
				scope="col"
				ref={ref}
				tabIndex={-1}
				aria-sort={ariaSort}
				style={resolvedStyle}
				className={cn(
					'group/th data-[sortable=true]:hover:text-azul-500 focus-visible:outline-focus h-9 min-h-9 p-2 text-start align-middle font-semibold tracking-wider whitespace-nowrap capitalize outline-hidden last:rounded-e-lg focus-visible:z-10 focus-visible:outline-2 focus-visible:outline-offset-2 data-[sortable=true]:cursor-pointer',
					{
						[`${TableHeadSize[size]}`]: size && width === undefined,
						['first:rounded-es-lg']: isTab,
						['first:rounded-s-lg']: !isTab,
						['relative select-none']: resizable && !stickyRight,
						['bg-azul sticky right-0 z-20 border-l border-white/15 shadow-[-6px_0_8px_-6px_rgba(0,0,0,0.28)] dark:border-slate-700/80 dark:bg-slate-800']:
							stickyRight
					},
					className
				)}
				onClick={
					handleSort
						? () => {
								if (shouldIgnoreSortClick?.()) return
								void handleSort(orderByField)
							}
						: undefined
				}
				{...props}
			>
				{resizable ? (
					<div className="flex items-center overflow-hidden pr-2">
						<span className="truncate">{children}</span>
						{sortIcons}
					</div>
				) : (
					<>
						{children}
						{sortIcons}
					</>
				)}
				{resizable && (
					<button
						type="button"
						aria-label={resizeLabel ?? 'Redimensionar columna'}
						title="Arrastra para ajustar el ancho (doble clic para autoajustar al contenido)"
						onPointerDown={onResizeStart}
						onClick={event => event.stopPropagation()}
						onDoubleClick={handleResizeDoubleClick}
						onKeyDown={handleResizeKeyDown}
						className="group/resizer focus-visible:outline-naranja-400 absolute top-0 right-0 z-20 flex h-full w-2.5 cursor-col-resize items-center justify-center border-0 bg-transparent p-0 focus-visible:outline-2"
					>
						<span
							aria-hidden="true"
							className={cn(
								'h-5 w-0.5 rounded-full transition-colors',
								isResizing
									? 'bg-naranja-400'
									: 'group-hover/resizer:bg-naranja-400 bg-white/25'
							)}
						/>
					</button>
				)}
			</th>
		)
	}
)

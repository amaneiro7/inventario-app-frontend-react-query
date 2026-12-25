import { type ReactNode, useMemo } from 'react'
import { type OrderType } from '@/entities/shared/domain/criteria/OrderType'
import { type Primitives } from '@/entities/shared/domain/value-objects/Primitives'
import { useTableColumnResize } from '@/shared/lib/hooks/useTableColumnResize'
import { Alert, AlertDescription, AlertTitle } from '@/shared/ui/Alert'
import { Badge } from '@/shared/ui/Badge'
import Button from '@/shared/ui/Button'
import { LinkAsButton } from '@/shared/ui/Button/LinkAsButton'
import { DetailsBoxWrapper } from '@/shared/ui/DetailsWrapper/DetailsBoxWrapper'
import { Icon } from '@/shared/ui/icon/Icon'
import { Input } from '@/shared/ui/Input/Input'
import { PaginationBar } from '@/shared/ui/Pagination/PaginationBar'
import { Table } from '@/shared/ui/Table/Table'
import { TableBody } from '@/shared/ui/Table/TableBody'
import { TableCell } from '@/shared/ui/Table/TableCell'
import { TableCellEmpty } from '@/shared/ui/Table/TableCellEmpty'
import { TableCellError } from '@/shared/ui/Table/TableCellError'
import { TableHead } from '@/shared/ui/Table/TableHead'
import { TableHeader } from '@/shared/ui/Table/TableHeader'
import { TablePageWrapper } from '@/shared/ui/Table/TablePageWrapper'
import { TableResetWidthsButton } from '@/shared/ui/Table/TableResetWidthsButton'
import { TableRow } from '@/shared/ui/Table/TableRow'
import { TableScrollContainer } from '@/shared/ui/Table/TableScrollContainer'
import {
	buildEditCatalogPath,
	buildEditCatalogState,
	type CatalogTabMeta
} from '../model/catalogConfig'

export type CatalogColumnSize =
	| 'auto'
	| 'xxSmall'
	| 'xSmall'
	| 'small'
	| 'medium'
	| 'large'
	| 'xLarge'
	| 'xxLarge'

export interface CatalogColumn<T> {
	id: string
	header: string
	size: CatalogColumnSize
	sortField?: string
	cellClassName?: string
	renderCell: (row: T) => ReactNode
}

interface CatalogTableViewProps<T> {
	tab: CatalogTabMeta
	columns: CatalogColumn<T>[]
	rows: T[]
	getRowId: (row: T) => string
	getRowName: (row: T) => string
	isLoading: boolean
	isFetching?: boolean
	isError: boolean
	onRetry: () => void
	searchValue: string
	onSearchChange: (value: string) => void
	onClearSearch: () => void
	pageNumber: number
	pageSize: number
	total: number
	totalPages: number
	onPageChange: (page: number) => void
	onPageSizeChange: (size: number) => void
	orderBy?: string
	orderType?: Primitives<OrderType>
	onSort: (field: string) => Promise<void>
	canCreate: boolean
	canEdit: boolean
}

const PAGE_SIZE_OPTIONS = [10, 25, 50, 100]
const SKELETON_ROWS = 6

const DEFAULT_WIDTH_BY_SIZE: Record<CatalogColumnSize, number> = {
	xxSmall: 70,
	xSmall: 90,
	small: 120,
	medium: 170,
	large: 230,
	xLarge: 290,
	xxLarge: 350,
	auto: 220
}

export function CatalogTableView<T>(props: CatalogTableViewProps<T>) {
	return <CatalogTableViewInner key={props.tab.id} {...props} />
}

function CatalogTableViewInner<T>({
	tab,
	columns,
	rows,
	getRowId,
	getRowName,
	isLoading,
	isFetching,
	isError,
	onRetry,
	searchValue,
	onSearchChange,
	onClearSearch,
	pageNumber,
	pageSize,
	total,
	totalPages,
	onPageChange,
	onPageSizeChange,
	orderBy,
	orderType,
	onSort,
	canCreate,
	canEdit
}: CatalogTableViewProps<T>) {
	const totalColumns = columns.length + (canEdit ? 1 : 0)

	const defaultWidths = useMemo(() => {
		const widths: Record<string, number> = {}
		for (const column of columns) {
			widths[column.id] = DEFAULT_WIDTH_BY_SIZE[column.size]
		}
		if (canEdit) {
			widths.actions = 120
		}
		return widths
	}, [columns, canEdit])

	const { getResizeProps, hasCustomWidths, resetAllWidths } = useTableColumnResize({
		storageKey: `catalog-table-widths:${tab.id}`,
		defaultWidths
	})

	const isRefreshing = Boolean(isFetching && !isLoading)

	return (
		<div className="flex w-full flex-col gap-4">
			<DetailsBoxWrapper>
				<div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
					<div className="space-y-1">
						<div className="flex flex-wrap items-center gap-2">
							<Icon
								name={tab.icon}
								aria-hidden="true"
								className="text-azul dark:text-azul-300 h-5 w-5"
							/>
							<h2 className="text-foreground text-base font-semibold">{tab.label}</h2>
							<Badge variant="neutral" size="sm">
								{total} {total === 1 ? 'registro' : 'registros'}
							</Badge>
						</div>
						<p className="text-muted-foreground text-xs">{tab.description}</p>
					</div>

					{canCreate && (
						<LinkAsButton
							to={tab.addPath}
							text={tab.addLabel}
							color="green"
							buttonSize="medium"
							className="shrink-0"
							icon={<Icon name="plusCircle" aria-hidden="true" className="h-4 w-4" />}
						/>
					)}
				</div>

				<div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
					<div className="w-full sm:max-w-sm">
						<Input
							id={`catalog-search-${tab.id}`}
							name={`catalog-search-${tab.id}`}
							type="search"
							label={`Buscar en ${tab.label}`}
							placeholder={tab.searchPlaceholder}
							transform
							value={searchValue}
							onChange={event => onSearchChange(event.target.value)}
						/>
					</div>

					<div className="flex flex-wrap items-center gap-2">
						<TableResetWidthsButton
							visible={hasCustomWidths}
							onReset={resetAllWidths}
						/>
						{searchValue && (
							<Button
								type="button"
								color="gray"
								size="content"
								buttonSize="medium"
								text="Limpiar búsqueda"
								onClick={onClearSearch}
								icon={<Icon name="x" aria-hidden="true" className="h-3.5 w-3.5" />}
							/>
						)}
					</div>
				</div>
			</DetailsBoxWrapper>

			{isError && (
				<Alert variant="destructive">
					<Icon name="alertCircle" aria-hidden="true" className="h-4 w-4" />
					<AlertTitle as="h3">No se pudo cargar el catálogo de {tab.label}</AlertTitle>
					<AlertDescription className="flex flex-wrap items-center justify-between gap-3">
						<span>Ocurrió un error al consultar los registros. Intenta nuevamente.</span>
						<Button
							type="button"
							color="blancoRed"
							size="content"
							buttonSize="small"
							text="Reintentar"
							onClick={onRetry}
						/>
					</AlertDescription>
				</Alert>
			)}

			<TablePageWrapper>
				<TableScrollContainer
					isFetching={isRefreshing}
					isStaleData={false}
					className="border-border/70 bg-card rounded-xl border shadow-xs"
				>
					<Table resizable className="w-full">
						<TableHeader>
							<TableRow>
								{columns.map(column =>
									column.sortField ? (
										<TableHead
											key={column.id}
											size={column.size}
											orderByField={column.sortField}
											orderBy={orderBy}
											orderType={orderType}
											handleSort={onSort}
											{...getResizeProps(column.id, column.header)}
										>
											{column.header}
										</TableHead>
									) : (
										<TableHead
											key={column.id}
											size={column.size}
											{...getResizeProps(column.id, column.header)}
										>
											{column.header}
										</TableHead>
									)
								)}
								{canEdit && (
									<TableHead
										size="small"
										stickyRight
										className="text-right"
										{...getResizeProps('actions', 'Acciones')}
									>
										Acciones
									</TableHead>
								)}
							</TableRow>
						</TableHeader>
						<TableBody>
							{isLoading ? (
								Array.from({ length: SKELETON_ROWS }).map((_, rowIndex) => (
									<TableRow key={`skeleton-${rowIndex}`}>
										{Array.from({ length: totalColumns }).map((__, colIndex) => (
											<TableCell
												key={`skeleton-${rowIndex}-${colIndex}`}
												size="auto"
											>
												<div className="bg-muted h-3.5 w-3/4 animate-pulse rounded" />
											</TableCell>
										))}
									</TableRow>
								))
							) : isError ? (
								<TableCellError />
							) : rows.length === 0 ? (
								<TableCellEmpty />
							) : (
								rows.map(row => {
									const rowId = getRowId(row)
									const rowName = getRowName(row)
									return (
										<TableRow key={rowId}>
											{columns.map(column => (
												<TableCell
													key={`${rowId}-${column.id}`}
													size={column.size}
													className={column.cellClassName}
												>
													{column.renderCell(row)}
												</TableCell>
											))}
											{canEdit && (
												<TableCell size="small" align="right" stickyRight className="pe-2">
													<LinkAsButton
														to={buildEditCatalogPath(
															tab.editBasePath,
															rowId
														)}
														state={buildEditCatalogState(
															tab.stateKey,
															row
														)}
														aria-label={`Editar ${tab.singularLabel} ${rowName}`}
														text="Editar"
														color="blanco"
														buttonSize="small"
														icon={
															<Icon
																name="edit"
																aria-hidden="true"
																className="h-3.5 w-3.5"
															/>
														}
													/>
												</TableCell>
											)}
										</TableRow>
									)
								})
							)}
						</TableBody>
					</Table>
				</TableScrollContainer>
			</TablePageWrapper>

			<PaginationBar
				totalPages={totalPages}
				currentPage={pageNumber}
				total={total}
				pageSize={pageSize}
				registerOptions={PAGE_SIZE_OPTIONS}
				handlePageClick={({ selected }) => onPageChange(selected + 1)}
				handlePageSize={onPageSizeChange}
			/>
		</div>
	)
}

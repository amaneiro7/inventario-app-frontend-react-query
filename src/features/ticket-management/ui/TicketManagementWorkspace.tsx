import { useEffect, useMemo, useState } from 'react'
import { cn } from '@/shared/lib/utils'
import { Alert, AlertDescription, AlertTitle } from '@/shared/ui/Alert'
import { Badge } from '@/shared/ui/Badge'
import Button from '@/shared/ui/Button'
import { DetailsBoxWrapper } from '@/shared/ui/DetailsWrapper/DetailsBoxWrapper'
import { Icon } from '@/shared/ui/icon/Icon'
import { CompactInput, compactFieldControlClass } from '@/shared/ui/Input/CompactField'
import { PaginationBar } from '@/shared/ui/Pagination/PaginationBar'
import { Table } from '@/shared/ui/Table/Table'
import { TableBody } from '@/shared/ui/Table/TableBody'
import { TableCell } from '@/shared/ui/Table/TableCell'
import { TableHead } from '@/shared/ui/Table/TableHead'
import { TableHeader } from '@/shared/ui/Table/TableHeader'
import { TablePageWrapper } from '@/shared/ui/Table/TablePageWrapper'
import { TableRow } from '@/shared/ui/Table/TableRow'
import {
	loadSampleTicketDataset,
	parseSnapshotFromTexts,
	type TicketDataSource,
	type TicketDatasetResult
} from '../api/ticketDataSource'
import {
	downloadTicketsCsv,
	extractTicketFilterOptions,
	filterTickets,
	summarizeTickets
} from '../model/ticketFilters'
import {
	formatTicketDate,
	resolveTicketPriorityVariant,
	resolveTicketStatusVariant
} from '../model/ticketMapper'
import { type TicketRecord } from '../model/ticketTypes'
import { TicketDetailModal } from './TicketDetailModal'

const PAGE_SIZE_OPTIONS = [10, 25, 50, 100]

interface TicketManagementWorkspaceProps {
	dataSource?: TicketDataSource
}

export function TicketManagementWorkspace({ dataSource }: TicketManagementWorkspaceProps) {
	const [dataset, setDataset] = useState<TicketDatasetResult>(() => loadSampleTicketDataset())
	const [isLoadingSource, setIsLoadingSource] = useState(Boolean(dataSource))
	const [sourceError, setSourceError] = useState<string | null>(null)
	const [selectedTicket, setSelectedTicket] = useState<TicketRecord | null>(null)

	const [search, setSearch] = useState('')
	const [statusFilter, setStatusFilter] = useState('all')
	const [priorityFilter, setPriorityFilter] = useState('all')
	const [groupFilter, setGroupFilter] = useState('all')
	const [onlyOverdue, setOnlyOverdue] = useState(false)
	const [pageNumber, setPageNumber] = useState(1)
	const [pageSize, setPageSize] = useState(25)

	useEffect(() => {
		if (!dataSource) return
		let active = true
		void Promise.resolve()
			.then(() => {
				if (!active) return null
				setIsLoadingSource(true)
				setSourceError(null)
				return dataSource.loadTickets()
			})
			.then(result => {
				if (!active || !result) return
				setDataset(result)
				setPageNumber(1)
			})
			.catch((error: unknown) => {
				if (!active) return
				setSourceError(
					error instanceof Error
						? error.message
						: 'No se pudo cargar la fuente de tickets.'
				)
			})
			.finally(() => {
				if (active) setIsLoadingSource(false)
			})

		return () => {
			active = false
		}
	}, [dataSource])

	const filterOptions = useMemo(
		() => extractTicketFilterOptions(dataset.tickets),
		[dataset.tickets]
	)

	const filteredTickets = useMemo(
		() =>
			filterTickets(dataset.tickets, {
				search,
				status: statusFilter,
				priority: priorityFilter,
				groupName: groupFilter,
				onlyOverdue
			}),
		[dataset.tickets, search, statusFilter, priorityFilter, groupFilter, onlyOverdue]
	)

	const summary = useMemo(() => summarizeTickets(dataset.tickets), [dataset.tickets])
	const totalPages = Math.max(1, Math.ceil(filteredTickets.length / pageSize))
	const safePage = Math.min(pageNumber, totalPages)
	const paginatedTickets = useMemo(() => {
		const start = (safePage - 1) * pageSize
		return filteredTickets.slice(start, start + pageSize)
	}, [filteredTickets, safePage, pageSize])

	const hasActiveFilters =
		search.trim().length > 0 ||
		statusFilter !== 'all' ||
		priorityFilter !== 'all' ||
		groupFilter !== 'all' ||
		onlyOverdue

	const handleSnapshotFilesChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
		const files = Array.from(event.target.files ?? [])
		if (files.length === 0) return

		setIsLoadingSource(true)
		setSourceError(null)

		try {
			const itemsFile =
				files.find(file => /items/i.test(file.name)) ??
				(files.length === 1 ? files[0] : undefined)
			if (!itemsFile) {
				throw new Error(
					'Incluye el archivo Items.json (o selecciona un único archivo JSON de casos).'
				)
			}

			const userFiles = files.filter(file => /user/i.test(file.name) && file !== itemsFile)
			const groupFiles = files.filter(file => /group/i.test(file.name) && file !== itemsFile)

			const [itemsText, usersTexts, groupsTexts] = await Promise.all([
				itemsFile.text(),
				Promise.all(userFiles.map(file => file.text())),
				Promise.all(groupFiles.map(file => file.text()))
			])

			const parsed = parseSnapshotFromTexts({
				itemsText,
				itemsFileName: itemsFile.name,
				usersTexts,
				groupsTexts
			})
			setDataset(parsed)
			setPageNumber(1)
		} catch (error) {
			setSourceError(
				error instanceof Error
					? error.message
					: 'El archivo JSON no tiene un formato válido.'
			)
		} finally {
			setIsLoadingSource(false)
			event.target.value = ''
		}
	}

	const handleResetFilters = () => {
		setSearch('')
		setStatusFilter('all')
		setPriorityFilter('all')
		setGroupFilter('all')
		setOnlyOverdue(false)
		setPageNumber(1)
	}

	const kpiCards = [
		{ label: 'Total tickets', value: summary.total, tone: 'text-foreground' },
		{ label: 'Abiertos / Proceso', value: summary.open, tone: 'text-status-info' },
		{ label: 'SLA vencidos', value: summary.overdue, tone: 'text-status-danger' },
		{ label: 'Alta / Urgente', value: summary.highPriority, tone: 'text-amber-700 dark:text-amber-300' },
		{ label: 'Finalizados', value: summary.closed, tone: 'text-status-success' }
	]

	return (
		<div className="flex w-full flex-col gap-4">
			<section
				aria-label="Resumen de tickets"
				className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5"
			>
				{kpiCards.map(card => (
					<div
						key={card.label}
						className="bg-card border-border/70 flex flex-col gap-1 rounded-xl border p-3.5 shadow-xs"
					>
						<span className="text-muted-foreground text-xs font-medium">
							{card.label}
						</span>
						<span className={cn('text-xl font-bold tracking-tight', card.tone)}>
							{card.value}
						</span>
					</div>
				))}
			</section>

			<DetailsBoxWrapper>
				<div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
					<div className="space-y-1">
						<div className="flex flex-wrap items-center gap-2">
							<Icon
								name="chipboardList"
								aria-hidden="true"
								className="text-azul dark:text-azul-300 h-5 w-5"
							/>
							<h2 className="text-foreground text-base font-semibold">
								Bandeja de casos SharePoint
							</h2>
							<Badge
								variant={
									dataset.meta.sourceType === 'sample' ? 'warning-soft' : 'info-soft'
								}
								size="sm"
							>
								{dataset.meta.sourceLabel}
							</Badge>
							<Badge variant="neutral" size="sm">
								{filteredTickets.length} resultados
							</Badge>
						</div>
						<p className="text-muted-foreground text-xs">
							Puedes cargar un snapshot local (<code className="font-mono">Items.json</code> y opcionalmente <code className="font-mono">users.json</code> / <code className="font-mono">Groups.json</code>) sin recargar credenciales ni inflar el bundle.
						</p>
					</div>

					<div className="flex flex-wrap items-center gap-2">
						<label className="border-azul-200 bg-card text-azul hover:bg-azul hover:text-white dark:border-slate-700 dark:text-azul-300 dark:hover:bg-azul-700 inline-flex h-8 cursor-pointer items-center gap-2 rounded-lg border px-3 text-xs font-medium shadow-xs transition-colors">
							<Icon name="database" aria-hidden="true" className="h-3.5 w-3.5" />
							<span>Cargar JSON(s)</span>
							<input
								type="file"
								accept=".json,application/json"
								multiple
								aria-label="Cargar archivos JSON de tickets"
								onChange={handleSnapshotFilesChange}
								className="sr-only"
							/>
						</label>

						{dataset.meta.sourceType !== 'sample' && (
							<Button
								type="button"
								color="gray"
								size="content"
								buttonSize="medium"
								text="Usar muestra"
								onClick={() => {
									setDataset(loadSampleTicketDataset())
									setSourceError(null)
									setPageNumber(1)
								}}
							/>
						)}

						<Button
							type="button"
							color="green"
							size="content"
							buttonSize="medium"
							text="Exportar CSV"
							disabled={filteredTickets.length === 0}
							onClick={() => downloadTicketsCsv(filteredTickets)}
							icon={<Icon name="scrollText" aria-hidden="true" className="h-4 w-4" />}
						/>
					</div>
				</div>

				<div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
					<CompactInput
						id="tickets-search"
						type="search"
						label="Buscar ticket"
						placeholder="ID, solicitante, zona o descripción..."
						value={search}
						onChange={value => {
							setSearch(value)
							setPageNumber(1)
						}}
					/>

					<div className="flex flex-col gap-1 text-xs">
						<label htmlFor="tickets-status" className="text-foreground font-medium">
							Estatus
						</label>
						<select
							id="tickets-status"
							value={statusFilter}
							onChange={event => {
								setStatusFilter(event.target.value)
								setPageNumber(1)
							}}
							className={compactFieldControlClass}
						>
							<option value="all">Todos ({dataset.tickets.length})</option>
							{filterOptions.statuses.map(status => (
								<option key={status} value={status}>
									{status}
								</option>
							))}
						</select>
					</div>

					<div className="flex flex-col gap-1 text-xs">
						<label htmlFor="tickets-priority" className="text-foreground font-medium">
							Prioridad
						</label>
						<select
							id="tickets-priority"
							value={priorityFilter}
							onChange={event => {
								setPriorityFilter(event.target.value)
								setPageNumber(1)
							}}
							className={compactFieldControlClass}
						>
							<option value="all">Todas</option>
							{filterOptions.priorities.map(priority => (
								<option key={priority} value={priority}>
									{priority}
								</option>
							))}
						</select>
					</div>

					<div className="flex flex-col gap-1 text-xs">
						<label htmlFor="tickets-group" className="text-foreground font-medium">
							Grupo / Gerencia
						</label>
						<select
							id="tickets-group"
							value={groupFilter}
							onChange={event => {
								setGroupFilter(event.target.value)
								setPageNumber(1)
							}}
							className={compactFieldControlClass}
						>
							<option value="all">Todos</option>
							{filterOptions.groups.map(group => (
								<option key={group} value={group}>
									{group}
								</option>
							))}
						</select>
					</div>
				</div>

				<div className="flex flex-wrap items-center justify-between gap-3 pt-1">
					<label className="text-foreground inline-flex cursor-pointer items-center gap-2 text-xs font-medium">
						<input
							type="checkbox"
							checked={onlyOverdue}
							onChange={event => {
								setOnlyOverdue(event.target.checked)
								setPageNumber(1)
							}}
							className="accent-azul-700 h-4 w-4 rounded"
						/>
						<span>Mostrar solo casos con SLA vencido</span>
					</label>

					{hasActiveFilters && (
						<Button
							type="button"
							color="gray"
							size="content"
							buttonSize="small"
							text="Limpiar filtros"
							onClick={handleResetFilters}
						/>
					)}
				</div>
			</DetailsBoxWrapper>

			{sourceError && (
				<Alert variant="destructive">
					<Icon name="alertCircle" aria-hidden="true" className="h-4 w-4" />
					<AlertTitle as="h3">Error al procesar la fuente de tickets</AlertTitle>
					<AlertDescription>{sourceError}</AlertDescription>
				</Alert>
			)}

			{!sourceError && dataset.meta.warning && (
				<Alert variant="warning">
					<Icon name="alertTriangle" aria-hidden="true" className="h-4 w-4" />
					<AlertTitle as="h3">Snapshot cargado con recuperación parcial</AlertTitle>
					<AlertDescription>{dataset.meta.warning}</AlertDescription>
				</Alert>
			)}

			<TablePageWrapper>
				<div className="border-border/70 bg-card w-full overflow-x-auto rounded-xl border shadow-xs">
					<Table className="w-full">
						<TableHeader>
							<TableRow>
								<TableHead size="xSmall">Caso</TableHead>
								<TableHead size="large">Solicitante / Zona</TableHead>
								<TableHead size="large">Grupo / Asignado</TableHead>
								<TableHead size="small">Prioridad</TableHead>
								<TableHead size="small">Estatus</TableHead>
								<TableHead size="medium">Fecha límite</TableHead>
								<TableHead size="small" className="text-right">
									Acciones
								</TableHead>
							</TableRow>
						</TableHeader>
						<TableBody>
							{isLoadingSource ? (
								Array.from({ length: 4 }).map((_, rowIndex) => (
									<TableRow key={`ticket-skeleton-${rowIndex}`}>
										{Array.from({ length: 7 }).map((__, colIndex) => (
											<TableCell
												key={`ticket-skeleton-${rowIndex}-${colIndex}`}
												size="auto"
											>
												<div className="bg-muted h-3.5 w-3/4 animate-pulse rounded" />
											</TableCell>
										))}
									</TableRow>
								))
							) : paginatedTickets.length === 0 ? (
								<TableRow>
									<TableCell
										colSpan={7}
										size="auto"
										className="text-muted-foreground h-20 text-center"
									>
										No hay tickets que coincidan con los filtros aplicados.
									</TableCell>
								</TableRow>
							) : (
								paginatedTickets.map(ticket => (
									<TableRow key={ticket.id}>
										<TableCell size="xSmall" className="font-mono font-semibold">
											#{ticket.id}
										</TableCell>
										<TableCell size="large" className="whitespace-normal py-1.5">
											<div className="font-medium">{ticket.requesterName}</div>
											<div className="text-muted-foreground text-[11px]">
												{ticket.locationZone}
											</div>
										</TableCell>
										<TableCell size="large" className="whitespace-normal py-1.5">
											<div className="text-xs font-medium">
												{ticket.groupName}
											</div>
											<div className="text-muted-foreground text-[11px]">
												{ticket.assignedToName}
											</div>
										</TableCell>
										<TableCell size="small">
											<Badge
												variant={resolveTicketPriorityVariant(
													ticket.priority
												)}
												size="sm"
											>
												{ticket.priority}
											</Badge>
										</TableCell>
										<TableCell size="small">
											<div className="flex flex-wrap items-center gap-1">
												<Badge
													variant={resolveTicketStatusVariant(
														ticket.status
													)}
													size="sm"
												>
													{ticket.status}
												</Badge>
												{ticket.isOverdue && (
													<Badge variant="danger-soft" size="sm">
														Vencido
													</Badge>
												)}
											</div>
										</TableCell>
										<TableCell size="medium">
											{formatTicketDate(ticket.dueAt)}
										</TableCell>
										<TableCell size="small" align="right" className="pe-2">
											<Button
												type="button"
												color="blanco"
												size="content"
												buttonSize="small"
												text="Ver detalle"
												aria-label={`Ver detalle del ticket ${ticket.id}`}
												onClick={() => setSelectedTicket(ticket)}
											/>
										</TableCell>
									</TableRow>
								))
							)}
						</TableBody>
					</Table>
				</div>
			</TablePageWrapper>

			<PaginationBar
				totalPages={totalPages}
				currentPage={safePage}
				total={filteredTickets.length}
				pageSize={pageSize}
				registerOptions={PAGE_SIZE_OPTIONS}
				handlePageClick={({ selected }) => setPageNumber(selected + 1)}
				handlePageSize={nextSize => {
					setPageSize(nextSize)
					setPageNumber(1)
				}}
			/>

			<TicketDetailModal ticket={selectedTicket} onClose={() => setSelectedTicket(null)} />
		</div>
	)
}

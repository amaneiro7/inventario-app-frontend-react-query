import { useEffect, useMemo, useState } from 'react'
import { Alert, AlertDescription, AlertTitle } from '@/shared/ui/Alert'
import { Icon } from '@/shared/ui/icon/Icon'
import { PaginationBar } from '@/shared/ui/Pagination/PaginationBar'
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
import { type TicketRecord } from '../model/ticketTypes'
import { TicketDetailModal } from './TicketDetailModal'
import { TicketFiltersToolbar } from './TicketFiltersToolbar'
import { TicketKpiStrip } from './TicketKpiStrip'
import { TicketListTable } from './TicketListTable'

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

	return (
		<div className="flex w-full flex-col gap-4">
			<TicketKpiStrip summary={summary} />

			<TicketFiltersToolbar
				sourceType={dataset.meta.sourceType}
				sourceLabel={dataset.meta.sourceLabel}
				totalTicketsCount={dataset.tickets.length}
				filteredTicketsCount={filteredTickets.length}
				search={search}
				statusFilter={statusFilter}
				priorityFilter={priorityFilter}
				groupFilter={groupFilter}
				onlyOverdue={onlyOverdue}
				hasActiveFilters={hasActiveFilters}
				filterOptions={filterOptions}
				onSnapshotFilesChange={handleSnapshotFilesChange}
				onResetToSample={() => {
					setDataset(loadSampleTicketDataset())
					setSourceError(null)
					setPageNumber(1)
				}}
				onExportCsv={() => downloadTicketsCsv(filteredTickets)}
				onSearchChange={value => {
					setSearch(value)
					setPageNumber(1)
				}}
				onStatusChange={value => {
					setStatusFilter(value)
					setPageNumber(1)
				}}
				onPriorityChange={value => {
					setPriorityFilter(value)
					setPageNumber(1)
				}}
				onGroupChange={value => {
					setGroupFilter(value)
					setPageNumber(1)
				}}
				onOnlyOverdueChange={checked => {
					setOnlyOverdue(checked)
					setPageNumber(1)
				}}
				onResetFilters={handleResetFilters}
			/>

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

			<TicketListTable
				tickets={paginatedTickets}
				isLoading={isLoadingSource}
				onSelectTicket={setSelectedTicket}
			/>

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

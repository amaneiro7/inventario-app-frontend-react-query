import { lazy, memo, Suspense, useEffect, useRef } from 'react'
import { Plus } from 'lucide-react'
import { cn } from '@/shared/lib/utils'
import Button from '@/shared/ui/Button'
import { Card, CardContent } from '@/shared/ui/Card'
import { Loading } from '@/shared/ui/Loading'
import type { ModalRef } from '@/shared/ui/Modal/Modal'
import { PortalTicketsSection } from '../PortalTicketsSection'
import { TicketConsoleDetailView } from '../TicketConsoleDetailView'
import { TicketCreateModal } from '../TicketCreateModal/index'
import { useTicketsConsoleWorkspace } from './model/useTicketsConsoleWorkspace'
import { ConsoleFiltersCard } from './ui/ConsoleFiltersCard'
import { ConsoleTicketsTable } from './ui/ConsoleTicketsTable'
import { exportTicketsCsv, printTicketsReport } from './utils/exportTicketsCsv'

const TicketDashboardSection = lazy(() =>
	import('../TicketDashboardSection').then(m => ({ default: m.TicketDashboardSection }))
)
const TicketCatalogAdminSection = lazy(() =>
	import('../TicketCatalogAdminSection').then(m => ({ default: m.TicketCatalogAdminSection }))
)

export const TicketsConsoleWorkspace = memo(() => {
	const createDialogRef = useRef<ModalRef>(null)
	const {
		isPortalOnly,
		canCreate,
		canReadPortalCatalog,
		canReadUnidades,
		canReadUsers,
		availableSections,
		activeSection,
		selectedTicketId,
		shouldOpenCreateModal,
		consumeCreateAction,
		view,
		setSelectedView,
		viewTabs,
		status,
		setStatus,
		priority,
		setPriority,
		slaStatus,
		setSlaStatus,
		areaId,
		setAreaId,
		categoryId,
		setCategoryId,
		assignedUnidadId,
		setAssignedUnidadId,
		assignedToUserId,
		setAssignedToUserId,
		searchInput,
		setSearchInput,
		page,
		setPage,
		areas,
		availableCategories,
		tickets,
		info,
		isLoading,
		isFetching,
		isError,
		error,
		refetch,
		hasActiveFilters,
		clearFilters,
		savedFiltersQuery,
		applySavedFilters,
		setSectionTab,
		openTicket,
		closeTicket
	} = useTicketsConsoleWorkspace()

	useEffect(() => {
		if (!shouldOpenCreateModal || activeSection !== 'console' || selectedTicketId) return
		createDialogRef.current?.handleOpen()
		consumeCreateAction()
	}, [shouldOpenCreateModal, activeSection, selectedTicketId, consumeCreateAction])

	if (isPortalOnly) {
		return <PortalTicketsSection showHeading={false} />
	}

	if (selectedTicketId) {
		return (
			<TicketConsoleDetailView
				ticketId={selectedTicketId}
				onBack={closeTicket}
				onOpenTicket={openTicket}
			/>
		)
	}

	const sectionSwitcher =
		availableSections.length > 1 ? (
			<fieldset
				data-tour="tickets-sections"
				className="border-border bg-muted/40 inline-flex flex-wrap gap-1 rounded-xl border p-1"
			>
				<legend className="sr-only">Secciones de Mesa de Ayuda y Tickets</legend>
				{availableSections.map(section => {
					const IconComp = section.icon
					const isActive = activeSection === section.key
					return (
						<button
							key={section.key}
							type="button"
							aria-pressed={isActive}
							onClick={() => setSectionTab(section.key)}
							className={cn(
								'inline-flex items-center gap-2 rounded-lg px-3.5 py-1.5 text-xs font-medium transition-colors sm:text-sm',
								isActive
									? 'bg-card text-foreground shadow-xs'
									: 'text-muted-foreground hover:text-foreground'
							)}
						>
							<IconComp className="h-4 w-4" aria-hidden="true" />
							{section.label}
						</button>
					)
				})}
			</fieldset>
		) : null

	if (activeSection === 'dashboard') {
		return (
			<div className="space-y-5">
				{sectionSwitcher}
				<Suspense fallback={<Loading />}>
					<TicketDashboardSection />
				</Suspense>
			</div>
		)
	}

	if (activeSection === 'catalog') {
		return (
			<div className="space-y-5">
				{sectionSwitcher}
				<Suspense fallback={<Loading />}>
					<TicketCatalogAdminSection />
				</Suspense>
			</div>
		)
	}

	return (
		<div className="space-y-5">
			{sectionSwitcher}
			<div className="flex flex-wrap items-center justify-between gap-3">
				<fieldset
					data-tour="tickets-views"
					className="border-border bg-muted/40 inline-flex flex-wrap gap-1 rounded-xl border p-1"
				>
					<legend className="sr-only">Vistas de la cola de tickets</legend>
					{viewTabs
						.filter(tab => tab.visible)
						.map(tab => {
							const isActive = view === tab.key
							return (
								<button
									key={tab.key}
									type="button"
									aria-pressed={isActive}
									onClick={() => {
										setSelectedView(tab.key)
										setPage(1)
									}}
									className={cn(
										'rounded-lg px-3.5 py-1.5 text-xs font-medium transition-colors sm:text-sm',
										isActive
											? 'bg-card text-foreground shadow-xs'
											: 'text-muted-foreground hover:text-foreground'
									)}
								>
									{tab.label}
								</button>
							)
						})}
				</fieldset>

				{canCreate && canReadPortalCatalog && (
					<div data-tour="tickets-new-btn">
						<Button
							type="button"
							color="orange"
							size="content"
							buttonSize="medium"
							text="Nuevo Ticket"
							onClick={() => createDialogRef.current?.handleOpen()}
							icon={<Plus className="h-4 w-4" aria-hidden />}
						/>
					</div>
				)}
			</div>

			<Card>
				<CardContent className="space-y-4 p-5">
					<ConsoleFiltersCard
						searchInput={searchInput}
						onSearchChange={value => {
							setSearchInput(value)
							setPage(1)
						}}
						status={status}
						onStatusChange={value => {
							setStatus(value)
							setPage(1)
						}}
						priority={priority}
						onPriorityChange={value => {
							setPriority(value)
							setPage(1)
						}}
						slaStatus={slaStatus}
						onSlaStatusChange={value => {
							setSlaStatus(value)
							setPage(1)
						}}
						areaId={areaId}
						onAreaChange={value => {
							setAreaId(value)
							setCategoryId('')
							setPage(1)
						}}
						categoryId={categoryId}
						onCategoryChange={value => {
							setCategoryId(value)
							setPage(1)
						}}
						assignedUnidadId={assignedUnidadId}
						onAssignedUnidadChange={value => {
							setAssignedUnidadId(value)
							setPage(1)
						}}
						assignedToUserId={assignedToUserId}
						onAssignedToUserChange={value => {
							setAssignedToUserId(value)
							setPage(1)
						}}
						areas={areas}
						availableCategories={availableCategories}
						canReadUnidades={canReadUnidades}
						canReadUsers={canReadUsers}
						total={info.total}
						isFetching={isFetching}
						isLoading={isLoading}
						hasActiveFilters={hasActiveFilters}
						onClearFilters={clearFilters}
						savedFiltersQuery={savedFiltersQuery}
						onApplySavedFilters={applySavedFilters}
						canExportCsv={tickets.length > 0 && !isLoading}
						onExportCsv={() => exportTicketsCsv(tickets)}
						onPrintReport={() => printTicketsReport(tickets)}
					/>

					<ConsoleTicketsTable
						tickets={tickets}
						info={info}
						page={page}
						onPageChange={setPage}
						isLoading={isLoading}
						isError={isError}
						error={error}
						onRetry={() => void refetch()}
						onOpenTicket={openTicket}
					/>
				</CardContent>
			</Card>

			{canCreate && canReadPortalCatalog && (
				<TicketCreateModal
					dialogRef={createDialogRef}
					mode="console"
					onClose={() => createDialogRef.current?.handleClose()}
					onCreated={created => openTicket(created.id)}
				/>
			)}
		</div>
	)
})

TicketsConsoleWorkspace.displayName = 'TicketsConsoleWorkspace'

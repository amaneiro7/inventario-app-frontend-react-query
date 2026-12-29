import { lazy, memo, Suspense, useMemo, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import {
	BarChart3,
	ChevronLeft,
	ChevronRight,
	FolderTree,
	Inbox,
	Plus,
	RotateCcw,
	Search
} from 'lucide-react'
import { usePermissionCheck } from '@/features/auth/hook/usePermissionCheck'
import {
	TICKET_PRIORITY_BADGE_VARIANT,
	TICKET_PRIORITY_LABELS,
	TICKET_SLA_STATUS_BADGE_VARIANT,
	TICKET_SLA_STATUS_LABELS,
	TICKET_STATUS_BADGE_VARIANT,
	TICKET_STATUS_LABELS,
	TICKET_TYPE_LABELS,
	TicketPriorityEnum,
	TicketSlaStatusEnum,
	TicketStatusEnum
} from '@/entities/ticket/domain/ticket.enums'
import type { TicketListView } from '@/entities/ticket/domain/ticket.types'
import {
	useTicketFullCatalog,
	useTicketPortalCatalog
} from '@/entities/ticket/infra/useTicketCatalogQueries'
import { useTicketsList } from '@/entities/ticket/infra/useTicketQueries'
import { PERMISSIONS } from '@/shared/config/permissions'
import { useDebounce } from '@/shared/lib/hooks/useDebounce'
import { formatDateTime } from '@/shared/lib/utils/formatDate'
import { Badge } from '@/shared/ui/Badge'
import Button from '@/shared/ui/Button'
import { Card, CardContent } from '@/shared/ui/Card'
import { FloatingSelect } from '@/shared/ui/Input/FloatingSelect'
import { Input } from '@/shared/ui/Input/Input'
import { InputFallback } from '@/shared/ui/Loading/InputFallback'
import { Loading } from '@/shared/ui/Loading'
import type { ModalRef } from '@/shared/ui/Modal/Modal'
import { cn } from '@/shared/lib/utils'
import { PortalTicketsSection } from './PortalTicketsSection'
import { TicketConsoleDetailView } from './TicketConsoleDetailView'
import { TicketCreateModal } from './TicketCreateModal'

const TicketDashboardSection = lazy(() =>
	import('./TicketDashboardSection').then(m => ({ default: m.TicketDashboardSection }))
)
const TicketCatalogAdminSection = lazy(() =>
	import('./TicketCatalogAdminSection').then(m => ({ default: m.TicketCatalogAdminSection }))
)

type WorkspaceSection = 'console' | 'dashboard' | 'catalog'

const UnidadCombobox = lazy(() =>
	import('@/entities/employee/unidad/infra/ui/UnidadComboBox').then(m => ({
		default: m.UnidadCombobox
	}))
)
const UserCombobox = lazy(() =>
	import('@/entities/user/infra/ui/UserComboBox').then(m => ({
		default: m.UserCombobox
	}))
)

export const TicketsConsoleWorkspace = memo(() => {
	const { hasPermission } = usePermissionCheck()
	const [searchParams, setSearchParams] = useSearchParams()
	const createDialogRef = useRef<ModalRef>(null)

	const canReadList = hasPermission(PERMISSIONS.TICKETS.READ_LIST)
	const canReadOwn = hasPermission(PERMISSIONS.TICKETS.READ_OWN)
	const canCreate = hasPermission(PERMISSIONS.TICKETS.CREATE)
	const canCreateOnBehalf = hasPermission(PERMISSIONS.TICKETS.CREATE_ON_BEHALF)
	const canRedirect = hasPermission(PERMISSIONS.TICKETS.REDIRECT)
	const canApprove = hasPermission(PERMISSIONS.TICKETS.APPROVE)
	const canManageCrossUnit = hasPermission(PERMISSIONS.TICKETS.MANAGE_CROSS_UNIT)
	const canReadPortalCatalog = hasPermission(PERMISSIONS.TICKET_CATALOG.READ_PORTAL)
	const canReadFullCatalog = hasPermission(PERMISSIONS.TICKET_CATALOG.READ_LIST)
	const canReadDashboard = hasPermission(PERMISSIONS.TICKETS.READ_DASHBOARD)
	const canReadUnidades = hasPermission(PERMISSIONS.UNIDADES.READ_LIST)
	const canReadUsers = hasPermission(PERMISSIONS.USERS.READ_LIST)

	const isPortalOnly =
		!canReadList &&
		!canCreateOnBehalf &&
		!canRedirect &&
		!canReadDashboard &&
		!canReadFullCatalog

	const requestedTab = searchParams.get('tab') as WorkspaceSection | null
	const availableSections: Array<{
		key: WorkspaceSection
		label: string
		icon: typeof Inbox
	}> = [
		...(canReadList || canReadOwn || canCreate
			? [{ key: 'console' as const, label: 'Consola de Tickets', icon: Inbox }]
			: []),
		...(canReadDashboard
			? [{ key: 'dashboard' as const, label: 'Dashboard SLA', icon: BarChart3 }]
			: []),
		...(canReadFullCatalog
			? [{ key: 'catalog' as const, label: 'Catálogo y Enrutamiento', icon: FolderTree }]
			: [])
	]
	const activeSection: WorkspaceSection =
		requestedTab && availableSections.some(s => s.key === requestedTab)
			? requestedTab
			: (availableSections[0]?.key ?? 'console')

	const selectedTicketId = searchParams.get('ticket')
	const [selectedView, setSelectedView] = useState<TicketListView | null>(null)
	const view: TicketListView = selectedView ?? (canManageCrossUnit ? 'all' : 'queue')
	const [status, setStatus] = useState<TicketStatusEnum | ''>('')
	const [priority, setPriority] = useState<TicketPriorityEnum | ''>('')
	const [slaStatus, setSlaStatus] = useState<TicketSlaStatusEnum | ''>('')
	const [areaId, setAreaId] = useState('')
	const [categoryId, setCategoryId] = useState('')
	const [assignedUnidadId, setAssignedUnidadId] = useState('')
	const [assignedToUserId, setAssignedToUserId] = useState('')
	const [searchInput, setSearchInput] = useState('')
	const [debouncedSearch] = useDebounce(searchInput, 250)
	const [page, setPage] = useState(1)

	const { data: fullCatalog } = useTicketFullCatalog(!isPortalOnly && canReadFullCatalog)
	const { data: portalCatalog } = useTicketPortalCatalog(
		!isPortalOnly && !canReadFullCatalog && canReadPortalCatalog
	)

	const areas = useMemo(
		() => (canReadFullCatalog ? fullCatalog?.areas : portalCatalog?.areas) ?? [],
		[canReadFullCatalog, fullCatalog?.areas, portalCatalog?.areas]
	)
	const availableCategories = useMemo(() => {
		if (!areaId) return []
		return areas.find(a => a.id === areaId)?.categories ?? []
	}, [areas, areaId])

	const { data, isLoading, isFetching, isError, error, refetch } = useTicketsList(
		{
			view,
			status,
			priority,
			slaStatus,
			areaId: areaId || undefined,
			categoryId: categoryId || undefined,
			assignedUnidadId: assignedUnidadId || undefined,
			assignedToUserId: assignedToUserId || undefined,
			search: debouncedSearch,
			page,
			pageSize: 20
		},
		!isPortalOnly && activeSection === 'console' && !selectedTicketId
	)

	if (isPortalOnly) {
		return <PortalTicketsSection showHeading={false} />
	}

	const setSectionTab = (nextTab: WorkspaceSection) => {
		const next = new URLSearchParams(searchParams)
		next.set('tab', nextTab)
		next.delete('ticket')
		setSearchParams(next)
	}

	const openTicket = (id: string) => {
		const next = new URLSearchParams(searchParams)
		next.set('ticket', id)
		setSearchParams(next)
	}

	const closeTicket = () => {
		const next = new URLSearchParams(searchParams)
		next.delete('ticket')
		setSearchParams(next)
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

	const viewTabs: Array<{ key: TicketListView; label: string; visible: boolean }> = [
		{ key: 'queue', label: 'Cola de unidad', visible: true },
		{ key: 'assigned', label: 'Asignados a mí', visible: true },
		{ key: 'approvals', label: 'Aprobaciones', visible: canApprove || canReadList },
		{ key: 'all', label: 'Todos', visible: canManageCrossUnit || canReadList },
		{ key: 'my', label: 'Mis solicitudes', visible: canReadOwn || canCreate }
	]

	const tickets = data?.data ?? []
	const info = data?.info ?? { total: 0, page: 1, totalPage: 1 }

	const hasActiveFilters = Boolean(
		status ||
			priority ||
			slaStatus ||
			areaId ||
			categoryId ||
			assignedUnidadId ||
			assignedToUserId ||
			searchInput
	)

	const clearFilters = () => {
		setStatus('')
		setPriority('')
		setSlaStatus('')
		setAreaId('')
		setCategoryId('')
		setAssignedUnidadId('')
		setAssignedToUserId('')
		setSearchInput('')
		setPage(1)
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
					<div
						data-tour="tickets-filters"
						className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4"
					>
						<Input
							id="console-tickets-search"
							name="search"
							type="search"
							label="Buscar ticket"
							placeholder="Código, asunto o solicitante..."
							value={searchInput}
							leftIcon={
								<Search
									className="text-muted-foreground h-4 w-4"
									aria-hidden="true"
								/>
							}
							onChange={event => {
								setSearchInput(event.target.value)
								setPage(1)
							}}
						/>

						<FloatingSelect
							id="console-filter-status"
							name="status"
							label="Estado"
							value={status}
							onChange={event => {
								setStatus(event.target.value as TicketStatusEnum | '')
								setPage(1)
							}}
						>
							<option value="">Todos los estados</option>
							{Object.values(TicketStatusEnum).map(s => (
								<option key={s} value={s}>
									{TICKET_STATUS_LABELS[s]}
								</option>
							))}
						</FloatingSelect>

						<FloatingSelect
							id="console-filter-priority"
							name="priority"
							label="Prioridad"
							value={priority}
							onChange={event => {
								setPriority(event.target.value as TicketPriorityEnum | '')
								setPage(1)
							}}
						>
							<option value="">Todas las prioridades</option>
							{Object.values(TicketPriorityEnum).map(p => (
								<option key={p} value={p}>
									{TICKET_PRIORITY_LABELS[p]}
								</option>
							))}
						</FloatingSelect>

						<FloatingSelect
							id="console-filter-sla"
							name="slaStatus"
							label="Estado SLA"
							value={slaStatus}
							onChange={event => {
								setSlaStatus(event.target.value as TicketSlaStatusEnum | '')
								setPage(1)
							}}
						>
							<option value="">Todos los SLA</option>
							{Object.values(TicketSlaStatusEnum).map(s => (
								<option key={s} value={s}>
									{TICKET_SLA_STATUS_LABELS[s]}
								</option>
							))}
						</FloatingSelect>

						{areas.length > 0 && (
							<FloatingSelect
								id="console-filter-area"
								name="areaId"
								label="Área"
								value={areaId}
								onChange={event => {
									setAreaId(event.target.value)
									setCategoryId('')
									setPage(1)
								}}
							>
								<option value="">Todas las áreas</option>
								{areas.map(area => (
									<option key={area.id} value={area.id}>
										{area.name}
									</option>
								))}
							</FloatingSelect>
						)}

						{availableCategories.length > 0 && (
							<FloatingSelect
								id="console-filter-category"
								name="categoryId"
								label="Categoría"
								value={categoryId}
								onChange={event => {
									setCategoryId(event.target.value)
									setPage(1)
								}}
							>
								<option value="">Todas las categorías</option>
								{availableCategories.map(cat => (
									<option key={cat.id} value={cat.id}>
										{cat.name}
									</option>
								))}
							</FloatingSelect>
						)}

						{canReadUnidades && (
							<Suspense fallback={<InputFallback />}>
								<UnidadCombobox
									method="search"
									name="filterUnidadId"
									label="Unidad"
									value={assignedUnidadId}
									handleChange={(_n, val) => {
										setAssignedUnidadId(String(val ?? ''))
										setPage(1)
									}}
								/>
							</Suspense>
						)}

						{canReadUsers && (
							<Suspense fallback={<InputFallback />}>
								<UserCombobox
									name="filterUserId"
									label="Agente"
									value={assignedToUserId}
									handleChange={(_n, val) => {
										setAssignedToUserId(String(val ?? ''))
										setPage(1)
									}}
								/>
							</Suspense>
						)}
					</div>

					<div className="flex flex-wrap items-center justify-between gap-2 text-xs">
						<span className="text-muted-foreground">
							<strong className="text-foreground">{info.total}</strong> ticket(s)
							encontrado(s)
							{isFetching && !isLoading ? ' · Actualizando...' : ''}
						</span>
						{hasActiveFilters && (
							<button
								type="button"
								onClick={clearFilters}
								className="text-azul dark:text-azul-300 inline-flex items-center gap-1 font-medium hover:underline"
							>
								<RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
								Limpiar filtros
							</button>
						)}
					</div>

					<div
						data-tour="tickets-table"
						className="border-border overflow-x-auto rounded-lg border"
					>
						<table className="w-full min-w-[880px] text-left text-sm">
							<thead className="bg-muted/60 text-muted-foreground text-xs uppercase">
								<tr>
									<th className="w-36 px-3 py-2.5 font-semibold">
										Código / Tipo
									</th>
									<th className="px-3 py-2.5 font-semibold">
										Asunto / Clasificación
									</th>
									<th className="w-44 px-3 py-2.5 font-semibold">Estado / SLA</th>
									<th className="w-28 px-3 py-2.5 font-semibold">Prioridad</th>
									<th className="w-48 px-3 py-2.5 font-semibold">
										Unidad / Asignado
									</th>
									<th className="w-36 px-3 py-2.5 font-semibold">Actualizado</th>
								</tr>
							</thead>
							<tbody className="divide-border divide-y">
								{isLoading ? (
									<tr>
										<td
											colSpan={6}
											className="text-muted-foreground px-4 py-10 text-center text-sm"
										>
											Cargando tickets...
										</td>
									</tr>
								) : isError ? (
									<tr>
										<td
											colSpan={6}
											className="text-destructive px-4 py-10 text-center text-sm"
										>
											<p className="font-medium">
												{error instanceof Error
													? error.message
													: 'No se pudieron cargar los tickets.'}
											</p>
											<button
												type="button"
												onClick={() => void refetch()}
												className="border-border bg-card text-foreground hover:bg-muted mt-3 inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium"
											>
												Reintentar
											</button>
										</td>
									</tr>
								) : tickets.length === 0 ? (
									<tr>
										<td
											colSpan={6}
											className="text-muted-foreground px-4 py-10 text-center text-sm"
										>
											No se encontraron tickets para la vista y filtros
											seleccionados.
										</td>
									</tr>
								) : (
									tickets.map(ticket => (
										<tr
											key={ticket.id}
											className="hover:bg-muted/40 cursor-pointer transition-colors"
											onClick={() => openTicket(ticket.id)}
										>
											<td className="space-y-0.5 px-3 py-3">
												<button
													type="button"
													onClick={event => {
														event.stopPropagation()
														openTicket(ticket.id)
													}}
													className="text-azul dark:text-azul-300 font-mono text-xs font-bold hover:underline"
												>
													{ticket.code}
												</button>
												{ticket.type && (
													<p className="text-muted-foreground text-[11px]">
														{TICKET_TYPE_LABELS[ticket.type] ??
															ticket.type}
													</p>
												)}
											</td>
											<td className="space-y-0.5 px-3 py-3 text-xs">
												<p className="text-foreground font-semibold">
													{ticket.title}
												</p>
												<p className="text-muted-foreground">
													{[
														ticket.area?.name,
														ticket.category?.name,
														ticket.requester?.userName
													]
														.filter(Boolean)
														.join(' · ')}
												</p>
											</td>
											<td
												className="space-y-1 px-3 py-3"
												aria-label={`${TICKET_STATUS_LABELS[ticket.status]}, SLA ${TICKET_SLA_STATUS_LABELS[ticket.slaStatus]}`}
											>
												<div>
													<Badge
														variant={
															TICKET_STATUS_BADGE_VARIANT[
																ticket.status
															]
														}
														size="sm"
													>
														{TICKET_STATUS_LABELS[ticket.status]}
													</Badge>
												</div>
												<div>
													<Badge
														variant={
															TICKET_SLA_STATUS_BADGE_VARIANT[
																ticket.slaStatus
															]
														}
														size="sm"
													>
														{TICKET_SLA_STATUS_LABELS[ticket.slaStatus]}
													</Badge>
												</div>
											</td>
											<td className="px-3 py-3">
												<Badge
													variant={
														TICKET_PRIORITY_BADGE_VARIANT[
															ticket.priority
														]
													}
													size="sm"
												>
													{TICKET_PRIORITY_LABELS[ticket.priority]}
												</Badge>
											</td>
											<td className="space-y-0.5 px-3 py-3 text-xs">
												<p className="text-foreground font-medium">
													{ticket.assignedUnidad?.name ?? 'Sin unidad'}
												</p>
												<p className="text-muted-foreground">
													{ticket.assignedTo?.userName ?? 'Sin asignar'}
												</p>
											</td>
											<td className="text-muted-foreground px-3 py-3 text-xs whitespace-nowrap">
												{formatDateTime(ticket.updatedAt)}
											</td>
										</tr>
									))
								)}
							</tbody>
						</table>
					</div>

					{info.totalPage > 1 && (
						<div className="flex flex-wrap items-center justify-between gap-2 text-xs">
							<span className="text-muted-foreground">
								Página {info.page} de {info.totalPage}
							</span>
							<div className="flex items-center gap-1.5">
								<button
									type="button"
									disabled={page <= 1}
									onClick={() => setPage(p => Math.max(1, p - 1))}
									className="border-border hover:bg-muted inline-flex items-center gap-1 rounded-md border px-2.5 py-1 disabled:opacity-50"
								>
									<ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
									Anterior
								</button>
								<button
									type="button"
									disabled={page >= info.totalPage}
									onClick={() => setPage(p => Math.min(info.totalPage, p + 1))}
									className="border-border hover:bg-muted inline-flex items-center gap-1 rounded-md border px-2.5 py-1 disabled:opacity-50"
								>
									Siguiente
									<ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
								</button>
							</div>
						</div>
					)}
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

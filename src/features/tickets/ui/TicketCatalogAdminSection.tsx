import { lazy, memo, Suspense, useRef, useState } from 'react'
import { Edit3, FolderTree, Plus, Route as RouteIcon, Trash2, X } from 'lucide-react'
import { usePermissionCheck } from '@/features/auth/hook/usePermissionCheck'
import {
	TICKET_PRIORITY_LABELS,
	TICKET_ROUTING_MODE_LABELS,
	TICKET_TYPE_LABELS,
	TICKET_VISIBILITY_SCOPE_LABELS
} from '@/entities/ticket/domain/ticket.enums'
import type {
	TicketAreaDto,
	TicketCategoryDto,
	TicketTemplateDto
} from '@/entities/ticket/domain/ticketCatalog.types'
import {
	useDeleteTicketArea,
	useDeleteTicketCategory,
	useDeleteTicketTemplate,
	useSaveTicketArea,
	useSaveTicketCategory,
	useTicketFullCatalog
} from '@/entities/ticket/infra/useTicketCatalogQueries'
import { PERMISSIONS } from '@/shared/config/permissions'
import { Badge } from '@/shared/ui/Badge'
import Button from '@/shared/ui/Button'
import { Card, CardContent } from '@/shared/ui/Card'
import { CircleSpinningIcon } from '@/shared/ui/icon/CircleSpinning'
import { InputFallback } from '@/shared/ui/Loading/InputFallback'
import { Loading } from '@/shared/ui/Loading'
import { ConfirmationModal } from '@/shared/ui/Modal/ConfirmationModal'
import { Dialog, type ModalRef } from '@/shared/ui/Modal/Modal'
import { cn } from '@/shared/lib/utils'
import { TicketRoutingRulesPanel } from './TicketRoutingRulesPanel'
import { TicketTemplateFormModal } from './TicketTemplateFormModal'

const UnidadCombobox = lazy(() =>
	import('@/entities/employee/unidad/infra/ui/UnidadComboBox').then(m => ({
		default: m.UnidadCombobox
	}))
)

type CatalogSubTab = 'tree' | 'routing'

const AreaFormBody = memo(
	({ area, onClose }: { area: TicketAreaDto | null; onClose: () => void }) => {
		const saveMutation = useSaveTicketArea()
		const [code, setCode] = useState(area?.code ?? '')
		const [name, setName] = useState(area?.name ?? '')
		const [description, setDescription] = useState(area?.description ?? '')
		const [isActive, setIsActive] = useState(area?.isActive !== false)
		const [sortOrder, setSortOrder] = useState(area?.sortOrder?.toString() ?? '0')

		const handleSubmit = async (event: React.FormEvent) => {
			event.preventDefault()
			try {
				await saveMutation.mutateAsync({
					id: area?.id,
					payload: {
						code: code.trim(),
						name: name.trim(),
						description: description.trim() || null,
						isActive,
						sortOrder: sortOrder ? Number(sortOrder) : 0,
						...(area?.version !== undefined ? { version: area.version } : {})
					}
				})
				onClose()
			} catch {
				// Notificado por el hook
			}
		}

		return (
			<div className="bg-card text-foreground flex flex-col">
				<div className="border-border flex items-center justify-between border-b px-6 py-4">
					<h2 className="text-base font-semibold">
						{area ? `Editar área: ${area.name}` : 'Nueva área de soporte'}
					</h2>
					<button type="button" onClick={onClose} aria-label="Cerrar" className="p-1">
						<X className="h-4 w-4" aria-hidden="true" />
					</button>
				</div>
				<form onSubmit={handleSubmit} className="space-y-3 p-6 text-xs">
					<div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
						<div className="space-y-1">
							<label htmlFor="area-code" className="block font-semibold">
								Código *
							</label>
							<input
								id="area-code"
								required
								type="text"
								value={code}
								onChange={e => setCode(e.target.value)}
								placeholder="Ej. TI"
								className="border-border bg-background h-9 w-full rounded-lg border px-2.5 font-mono"
							/>
						</div>
						<div className="space-y-1">
							<label htmlFor="area-name" className="block font-semibold">
								Nombre *
							</label>
							<input
								id="area-name"
								required
								type="text"
								value={name}
								onChange={e => setName(e.target.value)}
								className="border-border bg-background h-9 w-full rounded-lg border px-2.5"
							/>
						</div>
					</div>
					<div className="space-y-1">
						<label htmlFor="area-desc" className="block font-semibold">
							Descripción
						</label>
						<textarea
							id="area-desc"
							rows={2}
							value={description}
							onChange={e => setDescription(e.target.value)}
							className="border-border bg-background w-full rounded-lg border px-2.5 py-1.5"
						/>
					</div>
					<div className="flex flex-wrap items-center justify-between gap-3">
						<label className="flex cursor-pointer items-center gap-2 font-medium">
							<input
								type="checkbox"
								checked={isActive}
								onChange={e => setIsActive(e.target.checked)}
								className="accent-azul h-4 w-4 rounded"
							/>
							Área activa
						</label>
						<input
							type="number"
							aria-label="Orden del área"
							value={sortOrder}
							onChange={e => setSortOrder(e.target.value)}
							className="border-border bg-background h-8 w-24 rounded-lg border px-2 text-xs"
						/>
					</div>
					<div className="border-border flex justify-end gap-2 border-t pt-3">
						<Button
							type="button"
							color="gray"
							size="content"
							buttonSize="small"
							text="Cancelar"
							onClick={onClose}
						/>
						<Button
							type="submit"
							color="blue"
							size="content"
							buttonSize="small"
							text={saveMutation.isPending ? 'Guardando...' : 'Guardar'}
							disabled={saveMutation.isPending}
							icon={
								saveMutation.isPending ? (
									<CircleSpinningIcon width={14} />
								) : undefined
							}
						/>
					</div>
				</form>
			</div>
		)
	}
)

AreaFormBody.displayName = 'AreaFormBody'

const CategoryFormBody = memo(
	({
		category,
		defaultAreaId,
		areas,
		onClose
	}: {
		category: TicketCategoryDto | null
		defaultAreaId: string
		areas: TicketAreaDto[]
		onClose: () => void
	}) => {
		const { hasPermission } = usePermissionCheck()
		const canReadUnidades = hasPermission(PERMISSIONS.UNIDADES.READ_LIST)
		const saveMutation = useSaveTicketCategory()
		const [areaId, setAreaId] = useState(category?.areaId ?? defaultAreaId)
		const [name, setName] = useState(category?.name ?? '')
		const [description, setDescription] = useState(category?.description ?? '')
		const [defaultUnidadId, setDefaultUnidadId] = useState(category?.defaultUnidadId ?? '')
		const [isActive, setIsActive] = useState(category?.isActive !== false)
		const [sortOrder, setSortOrder] = useState(category?.sortOrder?.toString() ?? '0')

		const handleSubmit = async (event: React.FormEvent) => {
			event.preventDefault()
			try {
				await saveMutation.mutateAsync({
					id: category?.id,
					payload: {
						areaId,
						name: name.trim(),
						description: description.trim() || null,
						defaultUnidadId: defaultUnidadId || null,
						isActive,
						sortOrder: sortOrder ? Number(sortOrder) : 0,
						...(category?.version !== undefined ? { version: category.version } : {})
					}
				})
				onClose()
			} catch {
				// Notificado por el hook
			}
		}

		return (
			<div className="bg-card text-foreground flex flex-col">
				<div className="border-border flex items-center justify-between border-b px-6 py-4">
					<h2 className="text-base font-semibold">
						{category ? `Editar categoría: ${category.name}` : 'Nueva categoría'}
					</h2>
					<button type="button" onClick={onClose} aria-label="Cerrar" className="p-1">
						<X className="h-4 w-4" aria-hidden="true" />
					</button>
				</div>
				<form onSubmit={handleSubmit} className="space-y-3 p-6 text-xs">
					<div className="space-y-1">
						<label htmlFor="cat-area" className="block font-semibold">
							Área *
						</label>
						<select
							id="cat-area"
							required
							value={areaId}
							onChange={e => setAreaId(e.target.value)}
							className="border-border bg-background h-9 w-full rounded-lg border px-2.5"
						>
							{areas.map(a => (
								<option key={a.id} value={a.id}>
									{a.name}
								</option>
							))}
						</select>
					</div>
					<div className="space-y-1">
						<label htmlFor="cat-name" className="block font-semibold">
							Nombre *
						</label>
						<input
							id="cat-name"
							required
							type="text"
							value={name}
							onChange={e => setName(e.target.value)}
							className="border-border bg-background h-9 w-full rounded-lg border px-2.5"
						/>
					</div>
					<div className="space-y-1">
						<label htmlFor="cat-desc" className="block font-semibold">
							Descripción
						</label>
						<textarea
							id="cat-desc"
							rows={2}
							value={description}
							onChange={e => setDescription(e.target.value)}
							className="border-border bg-background w-full rounded-lg border px-2.5 py-1.5"
						/>
					</div>
					{canReadUnidades && (
						<Suspense fallback={<InputFallback />}>
							<UnidadCombobox
								method="search"
								name="defaultUnidadId"
								label="Unidad resolutora por defecto (opcional)"
								value={defaultUnidadId}
								handleChange={(_n, val) =>
									setDefaultUnidadId(String(val ?? ''))
								}
							/>
						</Suspense>
					)}
					<div className="flex flex-wrap items-center justify-between gap-3">
						<label className="flex cursor-pointer items-center gap-2 font-medium">
							<input
								type="checkbox"
								checked={isActive}
								onChange={e => setIsActive(e.target.checked)}
								className="accent-azul h-4 w-4 rounded"
							/>
							Categoría activa
						</label>
						<input
							type="number"
							aria-label="Orden de la categoría"
							value={sortOrder}
							onChange={e => setSortOrder(e.target.value)}
							className="border-border bg-background h-8 w-24 rounded-lg border px-2 text-xs"
						/>
					</div>
					<div className="border-border flex justify-end gap-2 border-t pt-3">
						<Button
							type="button"
							color="gray"
							size="content"
							buttonSize="small"
							text="Cancelar"
							onClick={onClose}
						/>
						<Button
							type="submit"
							color="blue"
							size="content"
							buttonSize="small"
							text={saveMutation.isPending ? 'Guardando...' : 'Guardar'}
							disabled={saveMutation.isPending}
							icon={
								saveMutation.isPending ? (
									<CircleSpinningIcon width={14} />
								) : undefined
							}
						/>
					</div>
				</form>
			</div>
		)
	}
)

CategoryFormBody.displayName = 'CategoryFormBody'

export const TicketCatalogAdminSection = memo(() => {
	const { hasPermission } = usePermissionCheck()
	const canManage = hasPermission(PERMISSIONS.TICKET_CATALOG.MANAGE)
	const deleteDialogRef = useRef<ModalRef>(null)

	const { data, isLoading } = useTicketFullCatalog(true)
	const deleteArea = useDeleteTicketArea()
	const deleteCategory = useDeleteTicketCategory()
	const deleteTemplate = useDeleteTicketTemplate()

	const [subTab, setSubTab] = useState<CatalogSubTab>('tree')
	const [selectedAreaId, setSelectedAreaId] = useState('')

	const [areaModalOpen, setAreaModalOpen] = useState(false)
	const [editingArea, setEditingArea] = useState<TicketAreaDto | null>(null)

	const [categoryModalOpen, setCategoryModalOpen] = useState(false)
	const [editingCategory, setEditingCategory] = useState<TicketCategoryDto | null>(null)

	const [templateModalOpen, setTemplateModalOpen] = useState(false)
	const [editingTemplate, setEditingTemplate] = useState<TicketTemplateDto | null>(null)
	const [defaultTemplateCategoryId, setDefaultTemplateCategoryId] = useState('')

	const [deleteTarget, setDeleteTarget] = useState<{
		kind: 'area' | 'category' | 'template'
		id: string
		label: string
	} | null>(null)

	if (isLoading) {
		return (
			<div className="py-12">
				<Loading />
			</div>
		)
	}

	const areas = data?.areas ?? []
	const routingRules = data?.routingRules ?? []
	const activeArea =
		areas.find(a => a.id === selectedAreaId) ?? areas[0] ?? null

	const handleConfirmDelete = async () => {
		if (!deleteTarget) return
		const target = deleteTarget
		deleteDialogRef.current?.handleClose()
		setDeleteTarget(null)
		try {
			if (target.kind === 'area') await deleteArea.mutateAsync(target.id)
			if (target.kind === 'category') await deleteCategory.mutateAsync(target.id)
			if (target.kind === 'template') await deleteTemplate.mutateAsync(target.id)
		} catch {
			// Notificado por el hook
		}
	}

	return (
		<div className="space-y-5">
			<fieldset className="border-border bg-muted/40 inline-flex flex-wrap gap-1 rounded-xl border p-1">
				<legend className="sr-only">Secciones de catálogo de tickets</legend>
				<button
					type="button"
					aria-pressed={subTab === 'tree'}
					onClick={() => setSubTab('tree')}
					className={cn(
						'inline-flex items-center gap-2 rounded-lg px-3.5 py-1.5 text-xs font-medium transition-colors sm:text-sm',
						subTab === 'tree'
							? 'bg-card text-foreground shadow-xs'
							: 'text-muted-foreground hover:text-foreground'
					)}
				>
					<FolderTree className="h-4 w-4" aria-hidden="true" />
					Áreas, Categorías y Plantillas
				</button>
				<button
					type="button"
					aria-pressed={subTab === 'routing'}
					onClick={() => setSubTab('routing')}
					className={cn(
						'inline-flex items-center gap-2 rounded-lg px-3.5 py-1.5 text-xs font-medium transition-colors sm:text-sm',
						subTab === 'routing'
							? 'bg-card text-foreground shadow-xs'
							: 'text-muted-foreground hover:text-foreground'
					)}
				>
					<RouteIcon className="h-4 w-4" aria-hidden="true" />
					Reglas de Enrutamiento y Simulador
				</button>
			</fieldset>

			{subTab === 'routing' ? (
				<TicketRoutingRulesPanel
					areas={areas}
					routingRules={routingRules}
					canManage={canManage}
				/>
			) : (
				<div className="grid grid-cols-1 gap-5 lg:grid-cols-[300px_1fr]">
					<Card className="h-fit">
						<CardContent className="space-y-3 p-4">
							<div className="flex items-center justify-between gap-2">
								<h3 className="text-sm font-semibold">Áreas ({areas.length})</h3>
								{canManage && (
									<button
										type="button"
										onClick={() => {
											setEditingArea(null)
											setAreaModalOpen(true)
										}}
										className="text-azul dark:text-azul-300 inline-flex items-center gap-1 text-xs font-semibold hover:underline"
									>
										<Plus className="h-3.5 w-3.5" aria-hidden="true" />
										Nueva
									</button>
								)}
							</div>

							{areas.length === 0 ? (
								<p className="text-muted-foreground text-xs">
									Sin áreas registradas.
								</p>
							) : (
								<ul className="space-y-1.5">
									{areas.map(area => {
										const isActiveArea = activeArea?.id === area.id
										return (
											<li
												key={area.id}
												className={cn(
													'border-border flex items-center justify-between gap-2 rounded-lg border p-2.5 text-xs transition-colors',
													isActiveArea
														? 'border-azul bg-azul/5 dark:border-azul-400'
														: 'hover:bg-muted/40'
												)}
											>
												<button
													type="button"
													onClick={() => setSelectedAreaId(area.id)}
													className="min-w-0 flex-1 text-left"
												>
													<div className="flex items-center gap-1.5">
														<span className="truncate font-semibold">
															{area.name}
														</span>
														{area.isActive === false && (
															<Badge variant="neutral" size="sm">
																Inactiva
															</Badge>
														)}
													</div>
													<p className="text-muted-foreground font-mono text-[11px]">
														{area.code} ·{' '}
														{area.categories?.length ?? 0} cat.
													</p>
												</button>
												{canManage && (
													<div className="flex shrink-0 items-center gap-1">
														<button
															type="button"
															aria-label={`Editar área ${area.name}`}
															onClick={() => {
																setEditingArea(area)
																setAreaModalOpen(true)
															}}
															className="text-muted-foreground hover:text-foreground rounded p-1"
														>
															<Edit3
																className="h-3.5 w-3.5"
																aria-hidden="true"
															/>
														</button>
														<button
															type="button"
															aria-label={`Eliminar área ${area.name}`}
															onClick={() => {
																setDeleteTarget({
																	kind: 'area',
																	id: area.id,
																	label: area.name
																})
																deleteDialogRef.current?.handleOpen()
															}}
															className="text-muted-foreground hover:text-destructive rounded p-1"
														>
															<Trash2
																className="h-3.5 w-3.5"
																aria-hidden="true"
															/>
														</button>
													</div>
												)}
											</li>
										)
									})}
								</ul>
							)}
						</CardContent>
					</Card>

					<Card>
						<CardContent className="space-y-4 p-5">
							{!activeArea ? (
								<p className="text-muted-foreground text-sm">
									Crea o selecciona un área para administrar sus categorías y
									plantillas.
								</p>
							) : (
								<>
									<div className="flex flex-wrap items-center justify-between gap-2">
										<div>
											<h3 className="text-base font-semibold">
												{activeArea.name}
											</h3>
											<p className="text-muted-foreground text-xs">
												{activeArea.description ||
													'Categorías y plantillas configuradas para esta área.'}
											</p>
										</div>
										{canManage && (
											<Button
												type="button"
												color="blue"
												size="content"
												buttonSize="small"
												text="Nueva categoría"
												onClick={() => {
													setEditingCategory(null)
													setCategoryModalOpen(true)
												}}
												icon={<Plus className="h-3.5 w-3.5" aria-hidden />}
											/>
										)}
									</div>

									{(activeArea.categories?.length ?? 0) === 0 ? (
										<p className="text-muted-foreground py-6 text-center text-xs">
											Esta área aún no tiene categorías.
										</p>
									) : (
										<div className="space-y-4">
											{(activeArea.categories ?? []).map(cat => (
												<div
													key={cat.id}
													className="border-border space-y-3 rounded-xl border p-4"
												>
													<div className="flex flex-wrap items-center justify-between gap-2">
														<div className="flex flex-wrap items-center gap-2">
															<h4 className="text-sm font-semibold">
																{cat.name}
															</h4>
															{cat.defaultUnidad?.name && (
																<Badge
																	variant="info-soft"
																	size="sm"
																>
																	Unidad: {cat.defaultUnidad.name}
																</Badge>
															)}
															{cat.isActive === false && (
																<Badge variant="neutral" size="sm">
																	Inactiva
																</Badge>
															)}
														</div>
														{canManage && (
															<div className="flex items-center gap-2">
																<button
																	type="button"
																	onClick={() => {
																		setEditingTemplate(null)
																		setDefaultTemplateCategoryId(
																			cat.id
																		)
																		setTemplateModalOpen(true)
																	}}
																	className="text-azul dark:text-azul-300 inline-flex items-center gap-1 text-xs font-medium hover:underline"
																>
																	<Plus
																		className="h-3.5 w-3.5"
																		aria-hidden="true"
																	/>
																	Plantilla
																</button>
																<button
																	type="button"
																	aria-label={`Editar categoría ${cat.name}`}
																	onClick={() => {
																		setEditingCategory(cat)
																		setCategoryModalOpen(true)
																	}}
																	className="text-muted-foreground hover:text-foreground rounded p-1"
																>
																	<Edit3
																		className="h-3.5 w-3.5"
																		aria-hidden="true"
																	/>
																</button>
																<button
																	type="button"
																	aria-label={`Eliminar categoría ${cat.name}`}
																	onClick={() => {
																		setDeleteTarget({
																			kind: 'category',
																			id: cat.id,
																			label: cat.name
																		})
																		deleteDialogRef.current?.handleOpen()
																	}}
																	className="text-muted-foreground hover:text-destructive rounded p-1"
																>
																	<Trash2
																		className="h-3.5 w-3.5"
																		aria-hidden="true"
																	/>
																</button>
															</div>
														)}
													</div>

													{(cat.templates?.length ?? 0) === 0 ? (
														<p className="text-muted-foreground text-xs">
															Sin plantillas registradas en esta
															categoría.
														</p>
													) : (
														<ul className="space-y-2">
															{(cat.templates ?? []).map(tpl => (
																<li
																	key={tpl.id}
																	className="border-border bg-muted/20 flex flex-wrap items-start justify-between gap-3 rounded-lg border p-3 text-xs"
																>
																	<div className="min-w-0 space-y-1.5">
																		<div className="flex flex-wrap items-center gap-1.5">
																			<span className="text-foreground font-semibold">
																				{tpl.name}
																			</span>
																			<Badge
																				variant="info-soft"
																				size="sm"
																			>
																				{
																					TICKET_TYPE_LABELS[
																						tpl
																							.ticketType
																					]
																				}
																			</Badge>
																			<Badge
																				variant="neutral"
																				size="sm"
																			>
																				{
																					TICKET_PRIORITY_LABELS[
																						tpl
																							.defaultPriority
																					]
																				}
																			</Badge>
																			<Badge
																				variant="neutral"
																				size="sm"
																			>
																				{
																					TICKET_ROUTING_MODE_LABELS[
																						tpl
																							.routingMode
																					]
																				}
																			</Badge>
																			<Badge
																				variant="neutral"
																				size="sm"
																			>
																				{
																					TICKET_VISIBILITY_SCOPE_LABELS[
																						tpl
																							.visibilityScope
																					]
																				}
																			</Badge>
																			{tpl.requiresApproval && (
																				<Badge
																					variant="warning-soft"
																					size="sm"
																				>
																					Aprobación
																				</Badge>
																			)}
																			{tpl.allowSelfClaim === false && (
																				<Badge
																					variant="warning-soft"
																					size="sm"
																				>
																					Solo asignación
																				</Badge>
																			)}
																			{tpl.allowSelfUnitCreation && (
																				<Badge
																					variant="neutral"
																					size="sm"
																				>
																					Propia unidad
																				</Badge>
																			)}
																			{tpl.isActive ===
																				false && (
																				<Badge
																					variant="danger-soft"
																					size="sm"
																				>
																					Inactiva
																				</Badge>
																			)}
																		</div>
																		{tpl.description && (
																			<p className="text-muted-foreground">
																				{tpl.description}
																			</p>
																		)}
																	</div>
																	{canManage && (
																		<div className="flex shrink-0 items-center gap-1">
																			<button
																				type="button"
																				aria-label={`Editar plantilla ${tpl.name}`}
																				onClick={() => {
																					setEditingTemplate(
																						tpl
																					)
																					setDefaultTemplateCategoryId(
																						cat.id
																					)
																					setTemplateModalOpen(
																						true
																					)
																				}}
																				className="text-muted-foreground hover:text-foreground rounded p-1"
																			>
																				<Edit3
																					className="h-3.5 w-3.5"
																					aria-hidden="true"
																				/>
																			</button>
																			<button
																				type="button"
																				aria-label={`Eliminar plantilla ${tpl.name}`}
																				onClick={() => {
																					setDeleteTarget(
																						{
																							kind: 'template',
																							id: tpl.id,
																							label: tpl.name
																						}
																					)
																					deleteDialogRef.current?.handleOpen()
																				}}
																				className="text-muted-foreground hover:text-destructive rounded p-1"
																			>
																				<Trash2
																					className="h-3.5 w-3.5"
																					aria-hidden="true"
																				/>
																			</button>
																		</div>
																	)}
																</li>
															))}
														</ul>
													)}
												</div>
											))}
										</div>
									)}
								</>
							)}
						</CardContent>
					</Card>
				</div>
			)}

			<Dialog
				open={areaModalOpen}
				onOpenChange={open => {
					if (!open) setAreaModalOpen(false)
				}}
				ariaLabel={editingArea ? 'Editar área' : 'Nueva área'}
				size="md"
			>
				{areaModalOpen && (
					<AreaFormBody
						key={editingArea?.id ?? 'new-area'}
						area={editingArea}
						onClose={() => setAreaModalOpen(false)}
					/>
				)}
			</Dialog>

			<Dialog
				open={categoryModalOpen}
				onOpenChange={open => {
					if (!open) setCategoryModalOpen(false)
				}}
				ariaLabel={editingCategory ? 'Editar categoría' : 'Nueva categoría'}
				size="md"
			>
				{categoryModalOpen && (
					<CategoryFormBody
						key={editingCategory?.id ?? 'new-cat'}
						category={editingCategory}
						defaultAreaId={activeArea?.id ?? ''}
						areas={areas}
						onClose={() => setCategoryModalOpen(false)}
					/>
				)}
			</Dialog>

			<TicketTemplateFormModal
				open={templateModalOpen}
				template={editingTemplate}
				defaultCategoryId={defaultTemplateCategoryId}
				areas={areas}
				onClose={() => setTemplateModalOpen(false)}
			/>

			<Dialog ref={deleteDialogRef} ariaLabel="Confirmar eliminación" size="sm">
				<ConfirmationModal
					title="Confirmar eliminación"
					onCancel={() => {
						deleteDialogRef.current?.handleClose()
						setDeleteTarget(null)
					}}
					onConfirm={handleConfirmDelete}
					description={
						<>
							¿Estás seguro de eliminar <strong>{deleteTarget?.label}</strong>?
						</>
					}
				/>
			</Dialog>
		</div>
	)
})

TicketCatalogAdminSection.displayName = 'TicketCatalogAdminSection'

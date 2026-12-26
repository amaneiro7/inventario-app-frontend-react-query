import { lazy, memo, Suspense, useRef, useState } from 'react'
import { Edit3, Play, Plus, Trash2, X } from 'lucide-react'
import { usePermissionCheck } from '@/features/auth/hook/usePermissionCheck'
import { TICKET_ROUTING_MODE_LABELS } from '@/entities/ticket/domain/ticket.enums'
import type {
	TicketAreaDto,
	TicketRoutingPreviewResultDto,
	TicketRoutingRuleDto
} from '@/entities/ticket/domain/ticketCatalog.types'
import {
	useDeleteTicketRoutingRule,
	usePreviewTicketRouting,
	useSaveTicketRoutingRule
} from '@/entities/ticket/infra/useTicketCatalogQueries'
import { PERMISSIONS } from '@/shared/config/permissions'
import { Badge } from '@/shared/ui/Badge'
import Button from '@/shared/ui/Button'
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/ui/Card'
import { CircleSpinningIcon } from '@/shared/ui/icon/CircleSpinning'
import { FloatingSelect } from '@/shared/ui/Input/FloatingSelect'
import { InputFallback } from '@/shared/ui/Loading/InputFallback'
import { ConfirmationModal } from '@/shared/ui/Modal/ConfirmationModal'
import { Dialog, type ModalRef } from '@/shared/ui/Modal/Modal'

const UnidadCombobox = lazy(() =>
	import('@/entities/employee/unidad/infra/ui/UnidadComboBox').then(m => ({
		default: m.UnidadCombobox
	}))
)
const LocationCombobox = lazy(() =>
	import('@/entities/locations/locations/infra/ui/LocationComboBox').then(m => ({
		default: m.LocationCombobox
	}))
)
const RegionCombobox = lazy(() =>
	import('@/entities/locations/region/infra/ui/RegionComboBox').then(m => ({
		default: m.RegionCombobox
	}))
)
const StateCombobox = lazy(() =>
	import('@/entities/locations/state/infra/ui/StateComboBox').then(m => ({
		default: m.StateCombobox
	}))
)
const CityCombobox = lazy(() =>
	import('@/entities/locations/city/infra/ui/CityComboBox').then(m => ({
		default: m.CityCombobox
	}))
)

interface RoutingRuleFormBodyProps {
	rule: TicketRoutingRuleDto | null
	areas: TicketAreaDto[]
	onClose: () => void
}

const RoutingRuleFormBody = memo(({ rule, areas, onClose }: RoutingRuleFormBodyProps) => {
	const saveMutation = useSaveTicketRoutingRule()

	const [areaId, setAreaId] = useState(rule?.areaId ?? '')
	const [categoryId, setCategoryId] = useState(rule?.categoryId ?? '')
	const [templateId, setTemplateId] = useState(rule?.templateId ?? '')
	const [regionId, setRegionId] = useState(rule?.regionId ?? '')
	const [stateId, setStateId] = useState(rule?.stateId ?? '')
	const [cityId, setCityId] = useState(rule?.cityId ?? '')
	const [locationId, setLocationId] = useState(rule?.locationId ?? '')
	const [targetUnidadId, setTargetUnidadId] = useState(rule?.targetUnidadId ?? '')
	const [priorityOrder, setPriorityOrder] = useState(rule?.priorityOrder?.toString() ?? '0')
	const [isActive, setIsActive] = useState(rule?.isActive !== false)
	const [error, setError] = useState<string | null>(null)

	const availableCategories = areaId
		? (areas.find(a => a.id === areaId)?.categories ?? [])
		: areas.flatMap(a => a.categories ?? [])

	const availableTemplates = categoryId
		? (availableCategories.find(c => c.id === categoryId)?.templates ?? [])
		: availableCategories.flatMap(c => c.templates ?? [])

	const handleSubmit = async (event: React.FormEvent) => {
		event.preventDefault()
		setError(null)
		if (!areaId && !categoryId && !templateId) {
			setError('Debes seleccionar al menos un área, categoría o plantilla.')
			return
		}
		if (!targetUnidadId) {
			setError('Debes seleccionar una unidad destino.')
			return
		}
		try {
			await saveMutation.mutateAsync({
				id: rule?.id,
				payload: {
					areaId: areaId || null,
					categoryId: categoryId || null,
					templateId: templateId || null,
					regionId: regionId || null,
					stateId: stateId || null,
					cityId: cityId || null,
					locationId: locationId || null,
					targetUnidadId,
					priorityOrder: priorityOrder ? Number(priorityOrder) : 0,
					isActive,
					...(rule?.version !== undefined ? { version: rule.version } : {})
				}
			})
			onClose()
		} catch {
			// Notificado por el hook
		}
	}

	return (
		<div className="bg-card text-foreground flex max-h-[85vh] flex-col">
			<div className="border-border flex items-center justify-between gap-3 border-b px-6 py-4">
				<h2 className="text-lg font-semibold">
					{rule ? 'Editar regla de enrutamiento' : 'Nueva regla de enrutamiento'}
				</h2>
				<button
					type="button"
					onClick={onClose}
					aria-label="Cerrar formulario de regla"
					className="text-muted-foreground hover:bg-muted rounded-md p-1.5"
				>
					<X className="h-4 w-4" aria-hidden="true" />
				</button>
			</div>

			<form onSubmit={handleSubmit} className="space-y-4 overflow-y-auto p-6 text-xs">
				<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
					<div className="border-border bg-muted/20 space-y-3 rounded-lg border p-3 sm:col-span-2">
						<p className="text-muted-foreground text-[11px] font-medium">
							Indica al menos un alcance: área, categoría o plantilla específica.
						</p>
						<div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
							<FloatingSelect
								id="rule-area"
								name="areaId"
								label="Área (opcional)"
								value={areaId}
								onChange={event => {
									setAreaId(event.target.value)
									setCategoryId('')
									setTemplateId('')
								}}
							>
								<option value="">Todas / Ninguna</option>
								{areas.map(area => (
									<option key={area.id} value={area.id}>
										{area.name}
									</option>
								))}
							</FloatingSelect>

							<FloatingSelect
								id="rule-category"
								name="categoryId"
								label="Categoría (opcional)"
								value={categoryId}
								onChange={event => {
									setCategoryId(event.target.value)
									setTemplateId('')
								}}
							>
								<option value="">Todas / Ninguna</option>
								{availableCategories.map(cat => (
									<option key={cat.id} value={cat.id}>
										{cat.name}
									</option>
								))}
							</FloatingSelect>

							<FloatingSelect
								id="rule-template"
								name="templateId"
								label="Plantilla (opcional)"
								value={templateId}
								onChange={event => setTemplateId(event.target.value)}
							>
								<option value="">Todas / Ninguna</option>
								{availableTemplates.map(tpl => (
									<option key={tpl.id} value={tpl.id}>
										{tpl.name}
									</option>
								))}
							</FloatingSelect>
						</div>
					</div>

					<Suspense fallback={<InputFallback />}>
						<RegionCombobox
							name="ruleRegionId"
							value={regionId}
							handleChange={(_n, val) => setRegionId(String(val ?? ''))}
						/>
					</Suspense>
					<Suspense fallback={<InputFallback />}>
						<StateCombobox
							name="ruleStateId"
							value={stateId}
							regionId={regionId || undefined}
							handleChange={(_n, val) => setStateId(String(val ?? ''))}
						/>
					</Suspense>
					<Suspense fallback={<InputFallback />}>
						<CityCombobox
							name="ruleCityId"
							value={cityId}
							stateId={stateId || undefined}
							regionId={regionId || undefined}
							handleChange={(_n, val) => setCityId(String(val ?? ''))}
						/>
					</Suspense>
					<Suspense fallback={<InputFallback />}>
						<LocationCombobox
							method="search"
							name="ruleLocationId"
							label="Ubicación específica"
							value={locationId}
							handleChange={(_n, val) => setLocationId(String(val ?? ''))}
						/>
					</Suspense>

					<Suspense fallback={<InputFallback />}>
						<UnidadCombobox
							method="search"
							name="ruleTargetUnidadId"
							label="Unidad destino *"
							value={targetUnidadId}
							handleChange={(_n, val) => setTargetUnidadId(String(val ?? ''))}
						/>
					</Suspense>

					<div className="space-y-1">
						<label htmlFor="rule-order" className="block font-semibold">
							Prioridad (orden)
						</label>
						<input
							id="rule-order"
							type="number"
							value={priorityOrder}
							onChange={event => setPriorityOrder(event.target.value)}
							className="border-border bg-background h-9 w-full rounded-lg border px-2.5 text-xs"
						/>
					</div>

					<label className="flex cursor-pointer items-center gap-2 font-medium sm:col-span-2">
						<input
							type="checkbox"
							checked={isActive}
							onChange={e => setIsActive(e.target.checked)}
							className="accent-azul h-4 w-4 rounded"
						/>
						Regla activa
					</label>
				</div>

				{error && (
					<p role="alert" className="text-destructive font-medium">
						{error}
					</p>
				)}

				<div className="border-border flex justify-end gap-2.5 border-t pt-4">
					<Button
						type="button"
						color="gray"
						size="content"
						buttonSize="medium"
						text="Cancelar"
						onClick={onClose}
					/>
					<Button
						type="submit"
						color="blue"
						size="content"
						buttonSize="medium"
						text={saveMutation.isPending ? 'Guardando...' : 'Guardar regla'}
						disabled={saveMutation.isPending}
						icon={saveMutation.isPending ? <CircleSpinningIcon width={16} /> : undefined}
					/>
				</div>
			</form>
		</div>
	)
})

RoutingRuleFormBody.displayName = 'RoutingRuleFormBody'

interface TicketRoutingRulesPanelProps {
	areas: TicketAreaDto[]
	routingRules: TicketRoutingRuleDto[]
	canManage: boolean
}

export const TicketRoutingRulesPanel = memo(
	({ areas, routingRules, canManage }: TicketRoutingRulesPanelProps) => {
		const { hasPermission } = usePermissionCheck()
		const canReadLocations = hasPermission(PERMISSIONS.LOCATIONS.READ_LIST)
		const deleteDialogRef = useRef<ModalRef>(null)

		const [simTemplateId, setSimTemplateId] = useState('')
		const [simLocationId, setSimLocationId] = useState('')
		const [simResult, setSimResult] = useState<TicketRoutingPreviewResultDto | null>(null)

		const [ruleModalOpen, setRuleModalOpen] = useState(false)
		const [editingRule, setEditingRule] = useState<TicketRoutingRuleDto | null>(null)
		const [ruleToDelete, setRuleToDelete] = useState<TicketRoutingRuleDto | null>(null)

		const previewMutation = usePreviewTicketRouting()
		const deleteMutation = useDeleteTicketRoutingRule()

		const handleSimulate = async (event: React.FormEvent) => {
			event.preventDefault()
			if (!simTemplateId) return
			try {
				const result = await previewMutation.mutateAsync({
					templateId: simTemplateId,
					locationId: simLocationId || undefined
				})
				setSimResult(result)
			} catch {
				setSimResult(null)
			}
		}

		const handleConfirmDelete = async () => {
			if (!ruleToDelete) return
			const id = ruleToDelete.id
			deleteDialogRef.current?.handleClose()
			setRuleToDelete(null)
			try {
				await deleteMutation.mutateAsync(id)
			} catch {
				// Notificado por el hook
			}
		}

		const describeTarget = (rule: TicketRoutingRuleDto): string => {
			if (rule.template?.name || rule.templateId) {
				return `Plantilla: ${rule.template?.name ?? rule.templateId}`
			}
			if (rule.category?.name || rule.categoryId) {
				return `Categoría: ${rule.category?.name ?? rule.categoryId}`
			}
			if (rule.area?.name || rule.areaId) {
				return `Área: ${rule.area?.name ?? rule.areaId}`
			}
			return 'Sin alcance'
		}

		const describeScope = (rule: TicketRoutingRuleDto): string => {
			const parts = [
				rule.location?.name ? `Ubicación: ${rule.location.name}` : null,
				rule.city?.name ? `Ciudad: ${rule.city.name}` : null,
				rule.state?.name ? `Estado: ${rule.state.name}` : null,
				rule.region?.name ? `Región: ${rule.region.name}` : null
			].filter(Boolean)
			return parts.length > 0 ? parts.join(' · ') : 'Por defecto'
		}

		return (
			<div className="space-y-5">
				<Card>
					<CardHeader className="pb-3">
						<CardTitle className="text-base">Simulador de Enrutamiento</CardTitle>
					</CardHeader>
					<CardContent className="space-y-4">
						<form
							onSubmit={handleSimulate}
							className="grid grid-cols-1 items-end gap-3 md:grid-cols-[1fr_1fr_auto]"
						>
							<div className="space-y-1">
								<label
									htmlFor="sim-template"
									className="text-muted-foreground block text-xs font-medium"
								>
									Plantilla
								</label>
								<select
									id="sim-template"
									value={simTemplateId}
									onChange={event => setSimTemplateId(event.target.value)}
									className="border-border bg-background h-9 w-full rounded-lg border px-2.5 text-xs"
								>
									<option value="">Seleccionar plantilla...</option>
									{areas.map(area =>
										(area.categories ?? []).map(cat => (
											<optgroup
												key={cat.id}
												label={`${area.name} — ${cat.name}`}
											>
												{(cat.templates ?? []).map(tpl => (
													<option key={tpl.id} value={tpl.id}>
														{tpl.name}
													</option>
												))}
											</optgroup>
										))
									)}
								</select>
							</div>

							{canReadLocations ? (
								<Suspense fallback={<InputFallback />}>
									<LocationCombobox
										method="search"
										name="simLocationId"
										label="Ubicación (opcional)"
										value={simLocationId}
										handleChange={(_n, val) =>
											setSimLocationId(String(val ?? ''))
										}
									/>
								</Suspense>
							) : (
								<div />
							)}

							<Button
								type="submit"
								color="blue"
								size="content"
								buttonSize="small"
								text={
									previewMutation.isPending ? 'Simulando...' : 'Simular ruta'
								}
								disabled={!simTemplateId || previewMutation.isPending}
								icon={
									previewMutation.isPending ? (
										<CircleSpinningIcon width={14} />
									) : (
										<Play className="h-3.5 w-3.5" aria-hidden />
									)
								}
							/>
						</form>

						{simResult && (
							<div className="border-border bg-muted/30 flex flex-wrap items-center gap-3 rounded-lg border p-3.5 text-xs">
								<Badge
									variant={simResult.matched ? 'success-soft' : 'warning-soft'}
									size="sm"
								>
									{simResult.matched
										? 'Coincidencia encontrada'
										: 'Sin coincidencia'}
								</Badge>
								{simResult.routingMode && (
									<span>
										Modo:{' '}
										<strong>
											{TICKET_ROUTING_MODE_LABELS[simResult.routingMode] ??
												simResult.routingMode}
										</strong>
									</span>
								)}
								<span>
									Destino:{' '}
									<strong>
										{simResult.targetUnidadName ??
											simResult.targetUnidadId ??
											'Sin unidad'}
									</strong>
								</span>
								{simResult.reason && (
									<span className="text-muted-foreground">{simResult.reason}</span>
								)}
							</div>
						)}
					</CardContent>
				</Card>

				<Card>
					<CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2 pb-3">
						<CardTitle className="text-base">
							Reglas de Enrutamiento Regional ({routingRules.length})
						</CardTitle>
						{canManage && (
							<Button
								type="button"
								color="orange"
								size="content"
								buttonSize="small"
								text="Nueva regla"
								onClick={() => {
									setEditingRule(null)
									setRuleModalOpen(true)
								}}
								icon={<Plus className="h-3.5 w-3.5" aria-hidden />}
							/>
						)}
					</CardHeader>
					<CardContent>
						<div className="border-border overflow-x-auto rounded-lg border">
							<table className="w-full min-w-[700px] text-left text-xs">
								<thead className="bg-muted/60 text-muted-foreground uppercase">
									<tr>
										<th className="px-3 py-2.5 font-semibold">
											Área / Categoría / Plantilla
										</th>
										<th className="px-3 py-2.5 font-semibold">Alcance</th>
										<th className="px-3 py-2.5 font-semibold">
											Unidad destino
										</th>
										<th className="px-3 py-2.5 font-semibold">Orden</th>
										<th className="px-3 py-2.5 font-semibold">Estado</th>
										{canManage && (
											<th className="px-3 py-2.5 text-right font-semibold">
												Acciones
											</th>
										)}
									</tr>
								</thead>
								<tbody className="divide-border divide-y">
									{routingRules.length === 0 ? (
										<tr>
											<td
												colSpan={canManage ? 6 : 5}
												className="text-muted-foreground px-4 py-8 text-center"
											>
												No hay reglas de enrutamiento configuradas.
											</td>
										</tr>
									) : (
										routingRules.map(rule => (
											<tr key={rule.id}>
												<td className="px-3 py-2.5 font-medium">
													{describeTarget(rule)}
												</td>
												<td className="px-3 py-2.5">
													{describeScope(rule)}
												</td>
												<td className="px-3 py-2.5 font-semibold">
													{rule.targetUnidad?.name ?? rule.targetUnidadId}
												</td>
												<td className="px-3 py-2.5 font-mono">
													{rule.priorityOrder ?? 0}
												</td>
												<td className="px-3 py-2.5">
													<Badge
														variant={
															rule.isActive !== false
																? 'success-soft'
																: 'neutral'
														}
														size="sm"
													>
														{rule.isActive !== false
															? 'Activa'
															: 'Inactiva'}
													</Badge>
												</td>
												{canManage && (
													<td className="px-3 py-2.5 text-right">
														<div className="inline-flex items-center gap-1">
															<button
																type="button"
																aria-label="Editar regla"
																onClick={() => {
																	setEditingRule(rule)
																	setRuleModalOpen(true)
																}}
																className="text-muted-foreground hover:bg-muted hover:text-foreground rounded p-1"
															>
																<Edit3
																	className="h-3.5 w-3.5"
																	aria-hidden="true"
																/>
															</button>
															<button
																type="button"
																aria-label="Eliminar regla"
																onClick={() => {
																	setRuleToDelete(rule)
																	deleteDialogRef.current?.handleOpen()
																}}
																className="text-muted-foreground hover:bg-destructive/10 hover:text-destructive rounded p-1"
															>
																<Trash2
																	className="h-3.5 w-3.5"
																	aria-hidden="true"
																/>
															</button>
														</div>
													</td>
												)}
											</tr>
										))
									)}
								</tbody>
							</table>
						</div>
					</CardContent>
				</Card>

				<Dialog
					open={ruleModalOpen}
					onOpenChange={open => {
						if (!open) setRuleModalOpen(false)
					}}
					ariaLabel={editingRule ? 'Editar regla' : 'Nueva regla'}
					size="lg"
				>
					{ruleModalOpen && (
						<RoutingRuleFormBody
							key={editingRule?.id ?? 'new-rule'}
							rule={editingRule}
							areas={areas}
							onClose={() => setRuleModalOpen(false)}
						/>
					)}
				</Dialog>

				<Dialog ref={deleteDialogRef} ariaLabel="Confirmar eliminación de regla" size="sm">
					<ConfirmationModal
						title="Eliminar regla de enrutamiento"
						onCancel={() => {
							deleteDialogRef.current?.handleClose()
							setRuleToDelete(null)
						}}
						onConfirm={handleConfirmDelete}
						description="¿Estás seguro de eliminar esta regla de enrutamiento?"
					/>
				</Dialog>
			</div>
		)
	}
)

TicketRoutingRulesPanel.displayName = 'TicketRoutingRulesPanel'

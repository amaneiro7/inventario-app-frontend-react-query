import { lazy, memo, Suspense, useReducer } from 'react'
import { Plus, Trash2, X } from 'lucide-react'
import { usePermissionCheck } from '@/features/auth/hook/usePermissionCheck'
import {
	useKnownErrorsList,
	useManualsList
} from '@/entities/knowledgeBase/infra/useKnowledgeBaseQueries'
import {
	TICKET_APPROVER_STRATEGY_LABELS,
	TICKET_PRIORITY_LABELS,
	TICKET_ROUTING_MODE_LABELS,
	TICKET_TYPE_LABELS,
	TICKET_VISIBILITY_SCOPE_LABELS,
	TicketApproverStrategyEnum,
	TicketPriorityEnum,
	TicketRoutingModeEnum,
	TicketTypeEnum,
	TicketVisibilityScopeEnum
} from '@/entities/ticket/domain/ticket.enums'
import type {
	TicketAreaDto,
	TicketFormFieldSchema,
	TicketFormFieldType,
	TicketTemplateDto
} from '@/entities/ticket/domain/ticketCatalog.types'
import {
	createInitialTemplateFormState,
	ticketTemplateFormReducer
} from '@/entities/ticket/infra/reducers/ticketTemplateFormReducer'
import { useSaveTicketTemplate } from '@/entities/ticket/infra/useTicketCatalogQueries'
import { PERMISSIONS } from '@/shared/config/permissions'
import Button from '@/shared/ui/Button'
import { HelpTooltip } from '@/shared/ui/HelpTooltip'
import { CircleSpinningIcon } from '@/shared/ui/icon/CircleSpinning'
import { FloatingSelect } from '@/shared/ui/Input/FloatingSelect'
import { Input } from '@/shared/ui/Input/Input'
import { Textarea } from '@/shared/ui/Input/Textarea'
import { InputFallback } from '@/shared/ui/Loading/InputFallback'
import { Dialog } from '@/shared/ui/Modal/Modal'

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

interface TicketTemplateFormModalProps {
	open: boolean
	template: TicketTemplateDto | null
	defaultCategoryId?: string
	areas: TicketAreaDto[]
	onClose: () => void
}

const FIELD_TYPES: Array<{ value: TicketFormFieldType; label: string }> = [
	{ value: 'text', label: 'Texto corto' },
	{ value: 'textarea', label: 'Texto largo' },
	{ value: 'number', label: 'Número' },
	{ value: 'date', label: 'Fecha' },
	{ value: 'select', label: 'Lista desplegable' },
	{ value: 'multiselect', label: 'Selección múltiple' },
	{ value: 'boolean', label: 'Sí / No (Checkbox)' }
]

const TemplateFormBody = memo(
	({
		template,
		defaultCategoryId,
		areas,
		onClose
	}: Omit<TicketTemplateFormModalProps, 'open'>) => {
		const { hasPermission } = usePermissionCheck()
		const canReadUnidades = hasPermission(PERMISSIONS.UNIDADES.READ_LIST)
		const canReadUsers = hasPermission(PERMISSIONS.USERS.READ_LIST)
		const canReadManuals = hasPermission(PERMISSIONS.MANUALS.READ_LIST)
		const canReadKnownErrors = hasPermission(PERMISSIONS.KNOWN_ERRORS.READ_LIST)

		const { data: manualsData } = useManualsList({ pageSize: 50 }, canReadManuals)
		const { data: knownErrorsData } = useKnownErrorsList({ pageSize: 50 }, canReadKnownErrors)
		const saveMutation = useSaveTicketTemplate()

		const [state, dispatch] = useReducer(ticketTemplateFormReducer, undefined, () =>
			createInitialTemplateFormState(template, defaultCategoryId, areas)
		)

		const setField = <
			K extends Exclude<
				keyof typeof state,
				'fields' | 'suggestedManualIds' | 'suggestedKnownErrorIds'
			>
		>(
			field: K,
			value: (typeof state)[K]
		) => {
			dispatch({ type: 'setField', payload: { field, value } })
		}

		const handleSubmit = async (event: React.FormEvent) => {
			event.preventDefault()
			dispatch({ type: 'setError', payload: null })

			if (!state.categoryId) {
				dispatch({ type: 'setError', payload: 'Debes seleccionar una categoría.' })
				return
			}
			if (!state.name.trim()) {
				dispatch({
					type: 'setError',
					payload: 'El nombre de la plantilla es obligatorio.'
				})
				return
			}

			const formSchema: TicketFormFieldSchema[] = state.fields
				.filter(f => f.name.trim() && f.label.trim())
				.map(f => ({
					name: f.name.trim(),
					label: f.label.trim(),
					type: f.type,
					required: f.required,
					...(f.placeholder.trim() ? { placeholder: f.placeholder.trim() } : {}),
					...(f.type === 'select' || f.type === 'multiselect'
						? {
								options: f.optionsText
									.split(',')
									.map(s => s.trim())
									.filter(Boolean)
							}
						: {})
				}))

			const defaultChecklist = state.checklistText
				.split('\n')
				.map(line => line.trim())
				.filter(Boolean)

			try {
				await saveMutation.mutateAsync({
					id: template?.id,
					payload: {
						categoryId: state.categoryId,
						code: state.code.trim() || undefined,
						name: state.name.trim(),
						description: state.description.trim() || null,
						ticketType: state.ticketType,
						defaultPriority: state.defaultPriority,
						routingMode: state.routingMode,
						fixedUnidadId:
							state.routingMode === TicketRoutingModeEnum.FIXED_UNIT
								? state.fixedUnidadId || null
								: null,
						visibilityScope: state.visibilityScope,
						requiresApproval: state.requiresApproval,
						approverStrategy: state.requiresApproval ? state.approverStrategy : null,
						approverUnidadId:
							state.requiresApproval &&
							state.approverStrategy === TicketApproverStrategyEnum.SPECIFIC_UNIT
								? state.approverUnidadId || null
								: null,
						approverUserId:
							state.requiresApproval &&
							state.approverStrategy === TicketApproverStrategyEnum.SPECIFIC_USER
								? state.approverUserId || null
								: null,
						allowFirstContactResolution: state.allowFcr,
						allowSelfClaim: state.allowSelfClaim,
						allowSelfUnitCreation: state.allowSelfUnitCreation,
						requiresDevice: state.requiresDevice,
						requiresLocation: state.requiresLocation,
						slaResponseMinutes: state.slaResponseMinutes
							? Number(state.slaResponseMinutes)
							: null,
						slaResolutionMinutes: state.slaResolutionMinutes
							? Number(state.slaResolutionMinutes)
							: null,
						formSchema,
						defaultChecklist,
						suggestedManualIds: state.suggestedManualIds,
						suggestedKnownErrorIds: state.suggestedKnownErrorIds,
						isActive: state.isActive,
						sortOrder: state.sortOrder ? Number(state.sortOrder) : 0,
						...(template?.version !== undefined ? { version: template.version } : {})
					}
				})
				onClose()
			} catch {
				// Notificado por el hook
			}
		}

		return (
			<div className="bg-card text-foreground flex max-h-[88vh] flex-col">
				<div className="border-border flex items-center justify-between gap-3 border-b px-6 py-4">
					<h2 className="text-lg font-semibold">
						{template ? `Editar plantilla: ${template.name}` : 'Nueva plantilla'}
					</h2>
					<button
						type="button"
						onClick={onClose}
						aria-label="Cerrar formulario de plantilla"
						className="text-muted-foreground hover:bg-muted rounded-md p-1.5"
					>
						<X className="h-4 w-4" aria-hidden="true" />
					</button>
				</div>

				<form onSubmit={handleSubmit} className="space-y-5 overflow-y-auto p-6 text-xs">
					<div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
						<FloatingSelect
							id="tpl-category"
							name="categoryId"
							label="Categoría"
							required
							value={state.categoryId}
							onChange={e => setField('categoryId', e.target.value)}
						>
							<option value="">Seleccionar...</option>
							{areas.map(area => (
								<optgroup key={area.id} label={area.name}>
									{(area.categories ?? []).map(cat => (
										<option key={cat.id} value={cat.id}>
											{cat.name}
										</option>
									))}
								</optgroup>
							))}
						</FloatingSelect>

						<Input
							id="tpl-name"
							name="name"
							label="Nombre"
							required
							value={state.name}
							onChange={e => setField('name', e.target.value)}
						/>

						<Input
							id="tpl-code"
							name="code"
							label="Código"
							placeholder="Ej. VPN_ACCESS"
							value={state.code}
							onChange={e => setField('code', e.target.value)}
						/>

						<div className="sm:col-span-2 lg:col-span-3">
							<Textarea
								id="tpl-desc"
								name="description"
								label="Descripción"
								rows={2}
								value={state.description}
								onChange={e => setField('description', e.target.value)}
							/>
						</div>

						<FloatingSelect
							id="tpl-type"
							name="ticketType"
							label="Tipo (interno)"
							value={state.ticketType}
							onChange={e => setField('ticketType', e.target.value as TicketTypeEnum)}
						>
							{Object.values(TicketTypeEnum).map(t => (
								<option key={t} value={t}>
									{TICKET_TYPE_LABELS[t]}
								</option>
							))}
						</FloatingSelect>

						<FloatingSelect
							id="tpl-priority"
							name="defaultPriority"
							label="Prioridad por defecto"
							value={state.defaultPriority}
							onChange={e =>
								setField('defaultPriority', e.target.value as TicketPriorityEnum)
							}
						>
							{Object.values(TicketPriorityEnum).map(p => (
								<option key={p} value={p}>
									{TICKET_PRIORITY_LABELS[p]}
								</option>
							))}
						</FloatingSelect>

						<FloatingSelect
							id="tpl-visibility"
							name="visibilityScope"
							label="Visibilidad"
							value={state.visibilityScope}
							onChange={e =>
								setField(
									'visibilityScope',
									e.target.value as TicketVisibilityScopeEnum
								)
							}
						>
							{Object.values(TicketVisibilityScopeEnum).map(v => (
								<option key={v} value={v}>
									{TICKET_VISIBILITY_SCOPE_LABELS[v]}
								</option>
							))}
						</FloatingSelect>

						<FloatingSelect
							id="tpl-routing"
							name="routingMode"
							label="Modo de enrutamiento"
							value={state.routingMode}
							onChange={e =>
								setField('routingMode', e.target.value as TicketRoutingModeEnum)
							}
						>
							{Object.values(TicketRoutingModeEnum).map(r => (
								<option key={r} value={r}>
									{TICKET_ROUTING_MODE_LABELS[r]}
								</option>
							))}
						</FloatingSelect>

						{state.routingMode === TicketRoutingModeEnum.FIXED_UNIT &&
							canReadUnidades && (
								<Suspense fallback={<InputFallback />}>
									<UnidadCombobox
										method="search"
										name="fixedUnidadId"
										label="Unidad fija destino"
										value={state.fixedUnidadId}
										handleChange={(_n, val) =>
											setField('fixedUnidadId', String(val ?? ''))
										}
									/>
								</Suspense>
							)}

						<Input
							id="tpl-sort"
							name="sortOrder"
							type="number"
							label="Orden"
							value={state.sortOrder}
							onChange={e => setField('sortOrder', e.target.value)}
						/>

						<Input
							id="tpl-sla-resp"
							name="slaResponseMinutes"
							type="number"
							min={0}
							label="SLA Respuesta (min)"
							value={state.slaResponseMinutes}
							onChange={e => setField('slaResponseMinutes', e.target.value)}
						/>

						<Input
							id="tpl-sla-res"
							name="slaResolutionMinutes"
							type="number"
							min={0}
							label="SLA Resolución (min)"
							value={state.slaResolutionMinutes}
							onChange={e => setField('slaResolutionMinutes', e.target.value)}
						/>
					</div>

					<div className="border-border grid grid-cols-1 gap-3 rounded-lg border p-3.5 sm:grid-cols-2 lg:grid-cols-3">
						<label className="flex cursor-pointer items-center gap-2 font-medium">
							<input
								type="checkbox"
								checked={state.isActive}
								onChange={e => setField('isActive', e.target.checked)}
								className="accent-azul h-4 w-4 rounded"
							/>
							Plantilla activa
						</label>
						<label className="flex cursor-pointer items-center gap-2 font-medium">
							<input
								type="checkbox"
								checked={state.allowFcr}
								onChange={e => setField('allowFcr', e.target.checked)}
								className="accent-azul h-4 w-4 rounded"
							/>
							Permitir resolución 1er contacto (FCR)
						</label>
						<div className="flex items-center gap-2">
							<label className="flex cursor-pointer items-center gap-2 font-medium">
								<input
									type="checkbox"
									checked={state.allowSelfClaim}
									onChange={e => setField('allowSelfClaim', e.target.checked)}
									className="accent-azul h-4 w-4 rounded"
								/>
								Permitir que los técnicos tomen el caso (autoasignación)
							</label>
							<HelpTooltip text="Si se desactiva, solo usuarios con permiso tickets:assign (Coordinador) o Administradores podrán tomarlo o asignarlo." />
						</div>
						<div className="flex items-center gap-2">
							<label className="flex cursor-pointer items-center gap-2 font-medium">
								<input
									type="checkbox"
									checked={state.allowSelfUnitCreation}
									onChange={e =>
										setField('allowSelfUnitCreation', e.target.checked)
									}
									className="accent-azul h-4 w-4 rounded"
								/>
								Permitir creación hacia la propia unidad
							</label>
							<HelpTooltip text="Permite a usuarios con permiso tickets:create-for-own-unit crear tickets enrutados a su propia unidad." />
						</div>
						<label className="flex cursor-pointer items-center gap-2 font-medium">
							<input
								type="checkbox"
								checked={state.requiresDevice}
								onChange={e => setField('requiresDevice', e.target.checked)}
								className="accent-azul h-4 w-4 rounded"
							/>
							Requiere equipo vinculado
						</label>
						<label className="flex cursor-pointer items-center gap-2 font-medium">
							<input
								type="checkbox"
								checked={state.requiresLocation}
								onChange={e => setField('requiresLocation', e.target.checked)}
								className="accent-azul h-4 w-4 rounded"
							/>
							Requiere ubicación
						</label>
						<label className="flex cursor-pointer items-center gap-2 font-medium">
							<input
								type="checkbox"
								checked={state.requiresApproval}
								onChange={e => setField('requiresApproval', e.target.checked)}
								className="accent-azul h-4 w-4 rounded"
							/>
							Requiere aprobación previa
						</label>
					</div>

					{state.requiresApproval && (
						<div className="grid grid-cols-1 gap-4 rounded-lg border border-amber-500/35 bg-amber-500/5 p-3.5 sm:grid-cols-2">
							<FloatingSelect
								id="tpl-approver-strat"
								name="approverStrategy"
								label="Estrategia de aprobación"
								value={state.approverStrategy}
								onChange={e =>
									setField(
										'approverStrategy',
										e.target.value as TicketApproverStrategyEnum
									)
								}
							>
								{Object.values(TicketApproverStrategyEnum).map(s => (
									<option key={s} value={s}>
										{TICKET_APPROVER_STRATEGY_LABELS[s]}
									</option>
								))}
							</FloatingSelect>
							{state.approverStrategy === TicketApproverStrategyEnum.SPECIFIC_UNIT &&
								canReadUnidades && (
									<Suspense fallback={<InputFallback />}>
										<UnidadCombobox
											method="search"
											name="approverUnidadId"
											label="Unidad aprobadora"
											value={state.approverUnidadId}
											handleChange={(_n, val) =>
												setField('approverUnidadId', String(val ?? ''))
											}
										/>
									</Suspense>
								)}
							{state.approverStrategy === TicketApproverStrategyEnum.SPECIFIC_USER &&
								canReadUsers && (
									<Suspense fallback={<InputFallback />}>
										<UserCombobox
											name="approverUserId"
											label="Usuario aprobador"
											value={state.approverUserId}
											handleChange={(_n, val) =>
												setField('approverUserId', String(val ?? ''))
											}
										/>
									</Suspense>
								)}
						</div>
					)}

					<div className="flex items-start gap-2">
						<Textarea
							id="tpl-checklist"
							name="checklistText"
							label="Checklist operativa por defecto (una tarea por línea)"
							rows={3}
							value={state.checklistText}
							placeholder={'Verificar identidad del solicitante\nValidar permisos en AD'}
							onChange={e => setField('checklistText', e.target.value)}
						/>
						<HelpTooltip text="Cada línea se creará automáticamente como una tarea verificable dentro de los tickets de esta plantilla." />
					</div>

					<div className="border-border space-y-3 rounded-lg border p-3.5">
						<div className="flex items-center justify-between gap-2">
							<h3 className="text-sm font-semibold">
								Campos dinámicos (formSchema)
							</h3>
							<button
								type="button"
								onClick={() => dispatch({ type: 'addDynamicField' })}
								className="border-border bg-background hover:bg-muted inline-flex items-center gap-1 rounded-md border px-2.5 py-1 text-xs font-medium"
							>
								<Plus className="h-3.5 w-3.5" aria-hidden="true" />
								Agregar campo
							</button>
						</div>

						{state.fields.length === 0 ? (
							<p className="text-muted-foreground">
								Sin campos adicionales configurados.
							</p>
						) : (
							<div className="space-y-3">
								{state.fields.map(field => (
									<div
										key={field.id}
										className="border-border bg-muted/20 grid grid-cols-1 gap-3 rounded-lg border p-3 sm:grid-cols-2 lg:grid-cols-3"
									>
										<Input
											id={`df-name-${field.id}`}
											name={`df-name-${field.id}`}
											label="Clave interna"
											value={field.name}
											placeholder="ej. sistema"
											onChange={e =>
												dispatch({
													type: 'updateDynamicField',
													payload: {
														id: field.id,
														patch: { name: e.target.value }
													}
												})
											}
										/>
										<Input
											id={`df-label-${field.id}`}
											name={`df-label-${field.id}`}
											label="Etiqueta visible"
											value={field.label}
											onChange={e =>
												dispatch({
													type: 'updateDynamicField',
													payload: {
														id: field.id,
														patch: { label: e.target.value }
													}
												})
											}
										/>
										<FloatingSelect
											id={`df-type-${field.id}`}
											name={`df-type-${field.id}`}
											label="Tipo"
											value={field.type}
											onChange={e =>
												dispatch({
													type: 'updateDynamicField',
													payload: {
														id: field.id,
														patch: {
															type: e.target
																.value as TicketFormFieldType
														}
													}
												})
											}
										>
											{FIELD_TYPES.map(ft => (
												<option key={ft.value} value={ft.value}>
													{ft.label}
												</option>
											))}
										</FloatingSelect>
										<Input
											id={`df-placeholder-${field.id}`}
											name={`df-placeholder-${field.id}`}
											label="Placeholder"
											value={field.placeholder}
											onChange={e =>
												dispatch({
													type: 'updateDynamicField',
													payload: {
														id: field.id,
														patch: { placeholder: e.target.value }
													}
												})
											}
										/>
										<label className="flex items-center gap-1.5 text-xs">
											<input
												type="checkbox"
												checked={field.required}
												onChange={e =>
													dispatch({
														type: 'updateDynamicField',
														payload: {
															id: field.id,
															patch: { required: e.target.checked }
														}
													})
												}
												className="accent-azul h-3.5 w-3.5 rounded"
											/>
											Obligatorio
										</label>
										<div className="flex items-center justify-end">
											<button
												type="button"
												onClick={() =>
													dispatch({
														type: 'removeDynamicField',
														payload: field.id
													})
												}
												aria-label="Eliminar campo dinámico"
												className="text-muted-foreground hover:text-destructive rounded p-1"
											>
												<Trash2 className="h-4 w-4" aria-hidden="true" />
											</button>
										</div>
										{(field.type === 'select' ||
											field.type === 'multiselect') && (
											<div className="sm:col-span-2 lg:col-span-3">
												<Input
													id={`df-options-${field.id}`}
													name={`df-options-${field.id}`}
													label="Opciones (separadas por coma)"
													value={field.optionsText}
													placeholder="Ej. ERP, Correo, VPN"
													onChange={e =>
														dispatch({
															type: 'updateDynamicField',
															payload: {
																id: field.id,
																patch: {
																	optionsText: e.target.value
																}
															}
														})
													}
												/>
											</div>
										)}
									</div>
								))}
							</div>
						)}
					</div>

					{(canReadManuals || canReadKnownErrors) && (
						<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
							{canReadManuals && (
								<div className="border-border space-y-2 rounded-lg border p-3">
									<p className="font-semibold">Manuales sugeridos</p>
									<div className="max-h-32 space-y-1.5 overflow-y-auto">
										{(manualsData?.data ?? []).map(m => (
											<label
												key={m.id}
												className="flex cursor-pointer items-center gap-2"
											>
												<input
													type="checkbox"
													checked={state.suggestedManualIds.includes(
														m.id
													)}
													onChange={() =>
														dispatch({
															type: 'toggleManual',
															payload: m.id
														})
													}
													className="accent-azul h-3.5 w-3.5 rounded"
												/>
												<span className="truncate">{m.title}</span>
											</label>
										))}
									</div>
								</div>
							)}
							{canReadKnownErrors && (
								<div className="border-border space-y-2 rounded-lg border p-3">
									<p className="font-semibold">Errores conocidos sugeridos</p>
									<div className="max-h-32 space-y-1.5 overflow-y-auto">
										{(knownErrorsData?.data ?? []).map(ke => (
											<label
												key={ke.id}
												className="flex cursor-pointer items-center gap-2"
											>
												<input
													type="checkbox"
													checked={state.suggestedKnownErrorIds.includes(
														ke.id
													)}
													onChange={() =>
														dispatch({
															type: 'toggleKnownError',
															payload: ke.id
														})
													}
													className="accent-azul h-3.5 w-3.5 rounded"
												/>
												<span className="truncate">
													[{ke.code}] {ke.title}
												</span>
											</label>
										))}
									</div>
								</div>
							)}
						</div>
					)}

					{state.localError && (
						<p role="alert" className="text-destructive font-medium">
							{state.localError}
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
							text={saveMutation.isPending ? 'Guardando...' : 'Guardar plantilla'}
							disabled={saveMutation.isPending}
							icon={
								saveMutation.isPending ? (
									<CircleSpinningIcon width={16} />
								) : undefined
							}
						/>
					</div>
				</form>
			</div>
		)
	}
)

TemplateFormBody.displayName = 'TemplateFormBody'

export const TicketTemplateFormModal = memo(
	({ open, template, defaultCategoryId, areas, onClose }: TicketTemplateFormModalProps) => {
		return (
			<Dialog
				open={open}
				onOpenChange={nextOpen => {
					if (!nextOpen) onClose()
				}}
				ariaLabel={template ? 'Editar plantilla de ticket' : 'Nueva plantilla de ticket'}
				size="xl"
			>
				{open && (
					<TemplateFormBody
						key={template?.id ?? `new-${defaultCategoryId ?? ''}`}
						template={template}
						defaultCategoryId={defaultCategoryId}
						areas={areas}
						onClose={onClose}
					/>
				)}
			</Dialog>
		)
	}
)

TicketTemplateFormModal.displayName = 'TicketTemplateFormModal'

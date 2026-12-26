import { lazy, memo, Suspense, use, useMemo, useReducer } from 'react'
import {
	AlertTriangle,
	ArrowLeft,
	CheckCircle2,
	HelpCircle,
	MapPin,
	Monitor,
	Search,
	ShieldAlert,
	X
} from 'lucide-react'
import { AuthContext } from '@/app/providers/AuthContext'
import { usePermissionCheck } from '@/features/auth/hook/usePermissionCheck'
import { startOnboardingTour } from '@/features/onboarding-tour/lib/startOnboardingTour'
import { useGetEmployee } from '@/entities/employee/employee/infra/hook/useGetEmployee'
import {
	TICKET_PRIORITY_LABELS,
	TicketPriorityEnum
} from '@/entities/ticket/domain/ticket.enums'
import type { TicketDto } from '@/entities/ticket/domain/ticket.types'
import type {
	TicketAreaDto,
	TicketTemplateDto
} from '@/entities/ticket/domain/ticketCatalog.types'
import { TicketDescription } from '@/entities/ticket/domain/value-object/TicketDescription'
import { TicketTitle } from '@/entities/ticket/domain/value-object/TicketTitle'
import {
	createInitialTicketFormState,
	extractEmployeeTicketDefaults,
	ticketCreateFormReducer
} from '@/entities/ticket/infra/reducers/ticketCreateFormReducer'
import { useTicketPortalCatalog } from '@/entities/ticket/infra/useTicketCatalogQueries'
import { useCreateTicket } from '@/entities/ticket/infra/useTicketQueries'
import { PERMISSIONS } from '@/shared/config/permissions'
import { Badge } from '@/shared/ui/Badge'
import Button from '@/shared/ui/Button'
import { HelpTooltip } from '@/shared/ui/HelpTooltip'
import { CircleSpinningIcon } from '@/shared/ui/icon/CircleSpinning'
import { FloatingSelect } from '@/shared/ui/Input/FloatingSelect'
import { Input } from '@/shared/ui/Input/Input'
import { Textarea } from '@/shared/ui/Input/Textarea'
import { InputFallback } from '@/shared/ui/Loading/InputFallback'
import { Dialog, type ModalRef } from '@/shared/ui/Modal/Modal'
import { cn } from '@/shared/lib/utils'
import {
	TicketDynamicFormFields,
	validateTicketCustomFields
} from './TicketDynamicFormFields'
import { TicketKnowledgeSuggestions } from './TicketKnowledgeSuggestions'

const LocationCombobox = lazy(() =>
	import('@/entities/locations/locations/infra/ui/LocationComboBox').then(m => ({
		default: m.LocationCombobox
	}))
)
const DeviceCombobox = lazy(() =>
	import('@/entities/devices/devices/infra/ui/DeviceComboBox').then(m => ({
		default: m.DeviceCombobox
	}))
)
const EmployeeCombobox = lazy(() =>
	import('@/entities/employee/employee/infra/ui/EmployeeComboBox').then(m => ({
		default: m.EmployeeCombobox
	}))
)

interface TicketCreateModalProps {
	dialogRef: React.RefObject<ModalRef | null>
	onClose: () => void
	onCreated?: (ticket: TicketDto) => void
	mode: 'portal' | 'console'
}

export const TicketCreateModal = memo(
	({ dialogRef, onClose, onCreated, mode }: TicketCreateModalProps) => {
		const {
			auth: { user }
		} = use(AuthContext)
		const { hasPermission } = usePermissionCheck()
		const canCreateOnBehalf = hasPermission(PERMISSIONS.TICKETS.CREATE_ON_BEHALF)
		const canReadLocations = hasPermission(PERMISSIONS.LOCATIONS.READ_LIST)
		const canReadDevices = hasPermission(PERMISSIONS.DEVICES.READ_LIST)
		const canReadEmployees = hasPermission(PERMISSIONS.EMPLOYEES.READ_LIST)
		const canReadEmployeeDetail = hasPermission(PERMISSIONS.EMPLOYEES.READ)

		const { data: catalogData, isLoading: isCatalogLoading } = useTicketPortalCatalog(true)
		const createMutation = useCreateTicket()

		const [state, dispatch] = useReducer(
			ticketCreateFormReducer,
			undefined,
			createInitialTicketFormState
		)

		const {
			selectedAreaId,
			catalogSearch,
			selectedTemplate,
			selectedAreaName,
			selectedCategoryName,
			formData,
			dirty,
			errors: formErrors
		} = state

		const targetEmployeeId =
			mode === 'console' && formData.affectedEmployeeId
				? formData.affectedEmployeeId
				: (user?.employeeId ?? '')

		const { data: employeeDetail } = useGetEmployee({
			id: canReadEmployeeDetail ? targetEmployeeId : ''
		})

		const effectiveEmployee =
			employeeDetail ?? (targetEmployeeId === user?.employeeId ? user?.employee : null)

		const employeeDefaults = useMemo(
			() => extractEmployeeTicketDefaults(effectiveEmployee),
			[effectiveEmployee]
		)

		const assignedDevices = useMemo(() => {
			if (
				effectiveEmployee &&
				'devices' in effectiveEmployee &&
				Array.isArray(effectiveEmployee.devices)
			) {
				return effectiveEmployee.devices
			}
			return []
		}, [effectiveEmployee])

		const resolvedContactPhone = dirty.contactPhone
			? formData.contactPhone
			: formData.contactPhone || employeeDefaults.contactPhone || ''

		const resolvedLocationId = dirty.locationId
			? formData.locationId
			: formData.locationId || employeeDefaults.locationId || ''

		const resolvedDeviceId = dirty.deviceId
			? formData.deviceId
			: formData.deviceId ||
				(selectedTemplate?.requiresDevice ? employeeDefaults.deviceId || '' : '')

		const prefilledLocationLabel =
			employeeDetail?.location?.name ??
			(resolvedLocationId ? 'Ubicación registrada en tu perfil' : '')

		const areas: TicketAreaDto[] = useMemo(() => catalogData?.areas ?? [], [catalogData])

		const activeAreaId =
			selectedAreaId && areas.some(a => a.id === selectedAreaId)
				? selectedAreaId
				: (areas[0]?.id ?? '')

		const filteredAreas = useMemo(() => {
			const query = catalogSearch.trim().toLowerCase()
			if (!query) {
				return areas.filter(area => area.id === activeAreaId)
			}
			return areas
				.map(area => {
					const matchingCategories = (area.categories ?? [])
						.map(category => {
							const matchingTemplates = (category.templates ?? []).filter(tpl =>
								[area.name, category.name, tpl.name, tpl.description]
									.filter(Boolean)
									.some(text => String(text).toLowerCase().includes(query))
							)
							return { ...category, templates: matchingTemplates }
						})
						.filter(cat => (cat.templates?.length ?? 0) > 0)
					return { ...area, categories: matchingCategories }
				})
				.filter(area => (area.categories?.length ?? 0) > 0)
		}, [areas, activeAreaId, catalogSearch])

		const handleClose = () => {
			dispatch({ type: 'reset' })
			onClose()
		}

		const handleSelectTemplate = (
			areaName: string,
			categoryName: string,
			template: TicketTemplateDto
		) => {
			dispatch({
				type: 'selectTemplate',
				payload: {
					areaName,
					categoryName,
					template,
					defaults: employeeDefaults
				}
			})
		}

		const handleSubmit = async (event: React.FormEvent) => {
			event.preventDefault()
			if (!selectedTemplate) return

			const nextErrors: Record<string, string> = {}

			if (!TicketTitle.isValid(formData.title)) {
				nextErrors.title = TicketTitle.invalidMessage(formData.title)
			}
			if (!TicketDescription.isValid(formData.description)) {
				nextErrors.description = TicketDescription.invalidMessage()
			}
			if (selectedTemplate.requiresLocation && canReadLocations && !resolvedLocationId) {
				nextErrors.locationId = 'Debes seleccionar una ubicación.'
			}
			if (selectedTemplate.requiresDevice && !resolvedDeviceId) {
				nextErrors.deviceId =
					canReadDevices || assignedDevices.length > 0
						? 'Esta plantilla requiere indicar el equipo afectado.'
						: 'Esta plantilla requiere un equipo asignado. Tu cuenta no muestra equipos disponibles para seleccionar; solicita apoyo a soporte TI para vincularlo.'
			}

			const customErrors = validateTicketCustomFields(
				selectedTemplate.formSchema,
				formData.customFields
			)
			Object.assign(nextErrors, customErrors)

			if (Object.keys(nextErrors).length > 0) {
				dispatch({ type: 'setErrors', payload: nextErrors })
				return
			}

			try {
				const res = await createMutation.mutateAsync({
					templateId: selectedTemplate.id,
					title: formData.title.trim(),
					description: formData.description.trim(),
					contactPhone: resolvedContactPhone.trim() || undefined,
					locationId: resolvedLocationId || undefined,
					locationDetail: formData.locationDetail.trim() || undefined,
					deviceId: resolvedDeviceId || undefined,
					affectedEmployeeId:
						mode === 'console' && canCreateOnBehalf && formData.affectedEmployeeId
							? formData.affectedEmployeeId
							: undefined,
					priority: mode === 'console' ? formData.priority : undefined,
					customFields:
						selectedTemplate.formSchema && selectedTemplate.formSchema.length > 0
							? formData.customFields
							: undefined
				})
				const created = res.data
				handleClose()
				if (created) {
					onCreated?.(created)
				}
			} catch {
				// Notificado por el hook
			}
		}

		const showLocationSection =
			Boolean(selectedTemplate?.requiresLocation) ||
			mode === 'console' ||
			Boolean(resolvedLocationId)
		const showDeviceSection = Boolean(selectedTemplate?.requiresDevice) || mode === 'console'
		const deviceMissingWithoutOptions =
			Boolean(selectedTemplate?.requiresDevice) &&
			!canReadDevices &&
			assignedDevices.length === 0

		return (
			<Dialog ref={dialogRef} ariaLabel="Nueva solicitud de soporte" size="xl">
				<div className="bg-card text-foreground flex max-h-[88vh] flex-col">
					<div className="border-border flex items-center justify-between gap-3 border-b px-6 py-4">
						<div>
							<h2 className="text-lg font-semibold">
								{selectedTemplate
									? 'Detalles de la solicitud'
									: 'Nueva solicitud de soporte'}
							</h2>
							<p className="text-muted-foreground text-xs">
								{selectedTemplate
									? `${selectedAreaName} · ${selectedCategoryName} · ${selectedTemplate.name}`
									: 'Selecciona el tipo de solicitud en el catálogo de servicios.'}
							</p>
						</div>
						<div className="flex items-center gap-2">
							<button
								type="button"
								onClick={() =>
									void startOnboardingTour('ticket-create-form', {
										userId: user?.id
									})
								}
								title="Ver guía paso a paso de este formulario"
								className="border-border bg-muted/60 text-foreground hover:bg-muted inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors"
							>
								<HelpCircle className="text-naranja h-3.5 w-3.5" aria-hidden />
								Guía
							</button>
							<button
								type="button"
								onClick={handleClose}
								aria-label="Cerrar modal de nueva solicitud"
								className="text-muted-foreground hover:bg-muted hover:text-foreground rounded-md p-1.5 transition-colors"
							>
								<X className="h-4 w-4" aria-hidden="true" />
							</button>
						</div>
					</div>

					<div className="flex-1 overflow-y-auto p-6">
						{!selectedTemplate ? (
							<div data-tour="ticket-form-catalog" className="space-y-5">
								<Input
									id="ticket-catalog-search"
									name="catalogSearch"
									type="search"
									label="Buscar servicio o solicitud"
									placeholder="Ej. VPN, impresora, acceso..."
									value={catalogSearch}
									leftIcon={
										<Search
											className="text-muted-foreground h-4 w-4"
											aria-hidden="true"
										/>
									}
									onChange={event =>
										dispatch({
											type: 'setCatalogSearch',
											payload: event.target.value
										})
									}
								/>

								{isCatalogLoading ? (
									<p className="text-muted-foreground py-8 text-center text-sm">
										Cargando catálogo de servicios...
									</p>
								) : areas.length === 0 ? (
									<p className="text-muted-foreground py-8 text-center text-sm">
										No hay servicios disponibles en el catálogo en este momento.
									</p>
								) : (
									<>
										{!catalogSearch.trim() && (
											<fieldset className="flex flex-wrap gap-2">
												<legend className="sr-only">
													Áreas de atención
												</legend>
												{areas.map(area => {
													const isActive = area.id === activeAreaId
													return (
														<button
															key={area.id}
															type="button"
															aria-pressed={isActive}
															onClick={() =>
																dispatch({
																	type: 'selectArea',
																	payload: area.id
																})
															}
															className={cn(
																'rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors',
																isActive
																	? 'border-azul bg-azul text-white dark:border-azul-400'
																	: 'border-border bg-background hover:bg-muted'
															)}
														>
															{area.name}
														</button>
													)
												})}
											</fieldset>
										)}

										{filteredAreas.length === 0 ? (
											<p className="text-muted-foreground py-6 text-center text-sm">
												No se encontraron solicitudes que coincidan con «
												{catalogSearch}».
											</p>
										) : (
											<div className="space-y-5">
												{filteredAreas.map(area => (
													<div key={area.id} className="space-y-4">
														{catalogSearch.trim() && (
															<h3 className="text-muted-foreground text-xs font-semibold tracking-wide uppercase">
																{area.name}
															</h3>
														)}
														{(area.categories ?? []).map(category => (
															<div
																key={category.id}
																className="space-y-2.5"
															>
																<h4 className="text-foreground text-sm font-semibold">
																	{category.name}
																</h4>
																<div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
																	{(category.templates ?? []).map(
																		tpl => (
																			<button
																				key={tpl.id}
																				type="button"
																				onClick={() =>
																					handleSelectTemplate(
																						area.name,
																						category.name,
																						tpl
																					)
																				}
																				className="border-border bg-background hover:border-azul/50 hover:bg-muted/40 flex flex-col items-start gap-2 rounded-xl border p-4 text-left transition-colors"
																			>
																				<div className="flex w-full items-start justify-between gap-2">
																					<span className="text-foreground text-sm font-semibold">
																						{tpl.name}
																					</span>
																					{mode ===
																						'console' && (
																						<Badge
																							variant="info-soft"
																							size="sm"
																						>
																							{tpl.ticketType ===
																							'INCIDENT'
																								? 'Incidente'
																								: 'Requerimiento'}
																						</Badge>
																					)}
																				</div>
																				{tpl.description && (
																					<p className="text-muted-foreground line-clamp-2 text-xs">
																						{
																							tpl.description
																						}
																					</p>
																				)}
																				<div className="flex flex-wrap gap-1.5 pt-1">
																					{tpl.requiresApproval && (
																						<Badge
																							variant="warning-soft"
																							size="sm"
																						>
																							<ShieldAlert
																								className="h-3 w-3"
																								aria-hidden="true"
																							/>
																							Requiere
																							aprobación
																						</Badge>
																					)}
																					{tpl.requiresDevice && (
																						<Badge
																							variant="neutral"
																							size="sm"
																						>
																							<Monitor
																								className="h-3 w-3"
																								aria-hidden="true"
																							/>
																							Equipo
																						</Badge>
																					)}
																					{tpl.requiresLocation && (
																						<Badge
																							variant="neutral"
																							size="sm"
																						>
																							<MapPin
																								className="h-3 w-3"
																								aria-hidden="true"
																							/>
																							Ubicación
																						</Badge>
																					)}
																				</div>
																			</button>
																		)
																	)}
																</div>
															</div>
														))}
													</div>
												))}
											</div>
										)}
									</>
								)}
							</div>
						) : (
							<form
								id="ticket-create-form"
								onSubmit={handleSubmit}
								className="space-y-5"
							>
								<div className="border-border bg-muted/30 flex flex-wrap items-center justify-between gap-2 rounded-lg border px-4 py-2.5 text-xs">
									<div className="flex items-center gap-2">
										<CheckCircle2
											className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400"
											aria-hidden="true"
										/>
										<span>
											<strong>{selectedTemplate.name}</strong>
											{selectedTemplate.requiresApproval && (
												<span className="text-muted-foreground">
													{' '}
													· Esta solicitud pasará por aprobación previa.
												</span>
											)}
										</span>
									</div>
									<button
										type="button"
										onClick={() => dispatch({ type: 'clearTemplate' })}
										className="text-azul dark:text-azul-300 inline-flex items-center gap-1 font-medium hover:underline"
									>
										<ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
										Cambiar tipo de solicitud
									</button>
								</div>

								<div data-tour="ticket-form-suggestions">
									<TicketKnowledgeSuggestions
										suggestedManualIds={selectedTemplate.suggestedManualIds}
										suggestedKnownErrorIds={
											selectedTemplate.suggestedKnownErrorIds
										}
									/>
								</div>

								<div data-tour="ticket-form-core" className="space-y-4">
									<div className="flex items-start gap-2">
										<Input
											id="ticket-title"
											name="title"
											type="text"
											label="Asunto / Título"
											value={formData.title}
											required
											maxLength={TicketTitle.MAX_LENGTH}
											placeholder="Describe brevemente tu solicitud o problema"
											error={Boolean(formErrors.title)}
											errorMessage={formErrors.title}
											onChange={event =>
												dispatch({
													type: 'setField',
													payload: {
														field: 'title',
														value: event.target.value
													}
												})
											}
										/>
										<HelpTooltip text="Resume el motivo de la solicitud en una frase corta (entre 3 y 200 caracteres)." />
									</div>

									<Textarea
										id="ticket-description"
										name="description"
										label="Descripción detallada"
										rows={4}
										required
										value={formData.description}
										placeholder="Incluye mensajes de error, desde cuándo ocurre y el impacto..."
										error={Boolean(formErrors.description)}
										errorMessage={formErrors.description}
										onChange={event =>
											dispatch({
												type: 'setField',
												payload: {
													field: 'description',
													value: event.target.value
												}
											})
										}
									/>

									<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
										<div className="flex items-start gap-2">
											<Input
												id="ticket-contact-phone"
												name="contactPhone"
												type="text"
												label="Teléfono o extensión de contacto"
												value={resolvedContactPhone}
												placeholder="Ej. Ext. 1234 / 0414-0000000"
												onChange={event =>
													dispatch({
														type: 'setField',
														payload: {
															field: 'contactPhone',
															value: event.target.value
														}
													})
												}
											/>
											<HelpTooltip text="Se precarga con tu extensión/teléfono registrado; puedes editarlo si prefieres otro medio de contacto." />
										</div>

										<Input
											id="ticket-location-detail"
											name="locationDetail"
											type="text"
											label="Detalle de ubicación (piso / oficina)"
											value={formData.locationDetail}
											placeholder="Ej. Piso 4, Gerencia de Operaciones"
											onChange={event =>
												dispatch({
													type: 'setField',
													payload: {
														field: 'locationDetail',
														value: event.target.value
													}
												})
											}
										/>

										{mode === 'console' && (
											<FloatingSelect
												id="ticket-priority"
												name="priority"
												label="Prioridad"
												value={formData.priority}
												onChange={event =>
													dispatch({
														type: 'setField',
														payload: {
															field: 'priority',
															value: event.target
																.value as TicketPriorityEnum
														}
													})
												}
											>
												{Object.values(TicketPriorityEnum).map(p => (
													<option key={p} value={p}>
														{TICKET_PRIORITY_LABELS[p]}
													</option>
												))}
											</FloatingSelect>
										)}

										{mode === 'console' &&
											canCreateOnBehalf &&
											canReadEmployees && (
												<div className="space-y-1">
													<Suspense fallback={<InputFallback />}>
														<EmployeeCombobox
															name="affectedEmployeeId"
															label="Empleado afectado (en nombre de)"
															value={formData.affectedEmployeeId}
															handleChange={(_n, val) => {
																const nextId = String(val ?? '')
																if (!nextId) {
																	dispatch({
																		type: 'clearAffectedEmployee'
																	})
																} else {
																	dispatch({
																		type: 'setField',
																		payload: {
																			field: 'affectedEmployeeId',
																			value: nextId
																		}
																	})
																}
															}}
														/>
													</Suspense>
												</div>
											)}
									</div>
								</div>

								{(showLocationSection || showDeviceSection) && (
									<div
										data-tour="ticket-form-assets"
										className="space-y-4 rounded-xl border border-dashed p-4"
									>
										<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
											{showLocationSection && (
												<div>
													{canReadLocations ? (
														<Suspense fallback={<InputFallback />}>
															<LocationCombobox
																method="search"
																name="locationId"
																label="Ubicación / Sede"
																value={resolvedLocationId}
																error={formErrors.locationId}
																required={
																	selectedTemplate.requiresLocation
																}
																handleChange={(_n, val) =>
																	dispatch({
																		type: 'setField',
																		payload: {
																			field: 'locationId',
																			value: String(val ?? '')
																		}
																	})
																}
															/>
														</Suspense>
													) : (
														<Input
															id="ticket-prefilled-location"
															name="prefilledLocation"
															label="Ubicación / Sede asignada"
															value={prefilledLocationLabel}
															readOnly
															transform
														/>
													)}
												</div>
											)}

											{showDeviceSection && (
												<div>
													{canReadDevices ? (
														<Suspense fallback={<InputFallback />}>
															<DeviceCombobox
																name="deviceId"
																label="Equipo afectado"
																value={resolvedDeviceId}
																error={formErrors.deviceId}
																required={
																	selectedTemplate.requiresDevice
																}
																handleChange={(_n, val) =>
																	dispatch({
																		type: 'setField',
																		payload: {
																			field: 'deviceId',
																			value: String(val ?? '')
																		}
																	})
																}
															/>
														</Suspense>
													) : assignedDevices.length > 0 ? (
														<div className="space-y-1">
															<FloatingSelect
																id="ticket-assigned-device"
																name="deviceId"
																label="Equipo afectado"
																value={resolvedDeviceId}
																required={
																	selectedTemplate.requiresDevice
																}
																onChange={event =>
																	dispatch({
																		type: 'setField',
																		payload: {
																			field: 'deviceId',
																			value: event.target
																				.value
																		}
																	})
																}
															>
																<option value="">
																	Seleccionar equipo...
																</option>
																{assignedDevices.map(dev => (
																	<option
																		key={dev.id}
																		value={dev.id}
																	>
																		{dev.computer?.computerName ||
																			dev.serial ||
																			dev.id}
																	</option>
																))}
															</FloatingSelect>
															{formErrors.deviceId && (
																<p
																	role="alert"
																	className="text-destructive text-xs"
																>
																	{formErrors.deviceId}
																</p>
															)}
														</div>
													) : null}
												</div>
											)}
										</div>

										{deviceMissingWithoutOptions && (
											<div
												role="alert"
												className="border-amber-500/40 bg-amber-500/10 flex items-start gap-2.5 rounded-lg border p-3 text-xs text-amber-900 dark:text-amber-200"
											>
												<AlertTriangle
													className="mt-0.5 h-4 w-4 shrink-0"
													aria-hidden="true"
												/>
												<p>
													{formErrors.deviceId ||
														'Esta plantilla requiere indicar el equipo afectado, pero no hay equipos disponibles para tu cuenta. Contacta a soporte TI o solicita que tu usuario incluya sus equipos asignados.'}
												</p>
											</div>
										)}
									</div>
								)}

								<TicketDynamicFormFields
									schema={selectedTemplate.formSchema}
									values={formData.customFields}
									errors={formErrors}
									disabled={createMutation.isPending}
									onChange={(name, value) =>
										dispatch({
											type: 'setCustomField',
											payload: { name, value }
										})
									}
								/>
							</form>
						)}
					</div>

					{selectedTemplate && (
						<div
							data-tour="ticket-form-submit"
							className="border-border flex flex-wrap items-center justify-end gap-3 border-t px-6 py-4"
						>
							<Button
								type="button"
								color="gray"
								size="content"
								buttonSize="medium"
								text="Cancelar"
								disabled={createMutation.isPending}
								onClick={handleClose}
							/>
							<Button
								type="submit"
								form="ticket-create-form"
								color="blue"
								size="content"
								buttonSize="medium"
								text={createMutation.isPending ? 'Creando...' : 'Enviar solicitud'}
								disabled={createMutation.isPending}
								icon={
									createMutation.isPending ? (
										<CircleSpinningIcon width={18} />
									) : undefined
								}
							/>
						</div>
					)}
				</div>
			</Dialog>
		)
	}
)

TicketCreateModal.displayName = 'TicketCreateModal'

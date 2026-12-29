import { memo } from 'react'
import {
	TICKET_PRIORITY_LABELS,
	TicketPriorityEnum
} from '@/entities/ticket/domain/ticket.enums'
import type { TicketContextDeviceDto } from '@/entities/ticket/domain/ticket.types'
import type { TicketTemplateDto } from '@/entities/ticket/domain/ticketCatalog.types'
import type {
	TicketCreateFormAction,
	TicketCreateFormData
} from '@/entities/ticket/infra/reducers/ticketCreateFormReducer'
import { TicketTitle } from '@/entities/ticket/domain/value-object/TicketTitle'
import { HelpTooltip } from '@/shared/ui/HelpTooltip'
import { CircleSpinningIcon } from '@/shared/ui/icon/CircleSpinning'
import { Icon } from '@/shared/ui/icon/Icon'
import { Combobox } from '@/shared/ui/Input/Combobox'
import { FloatingSelect } from '@/shared/ui/Input/FloatingSelect'
import { Input } from '@/shared/ui/Input/Input'
import { Textarea } from '@/shared/ui/Input/Textarea'
import { TicketDynamicFormFields } from '../../TicketDynamicFormFields'
import { TicketKnowledgeSuggestions } from '../../TicketKnowledgeSuggestions'
import type { ModeTicketCreateModal } from '../index'
import { formatContextDeviceLabel } from '../utils/formatContextDeviceLabel'

interface ComboboxOption {
	id: string
	name: string
}

interface TicketCreateFormStepProps {
	mode: ModeTicketCreateModal
	canCreateOnBehalf: boolean
	selectedTemplate: TicketTemplateDto
	formData: TicketCreateFormData
	formErrors: Record<string, string>
	submitError: string | null
	isSubmitting: boolean
	resolvedContactPhone: string
	resolvedLocationId: string
	resolvedDeviceId: string
	hasThirdPartyEmployee: boolean
	showDeviceSection: boolean
	locationSearch: string
	locationOptions: ComboboxOption[]
	isLocationsLoading: boolean
	isLocationsFetching: boolean
	employeeSearch: string
	employeeOptions: ComboboxOption[]
	isEmployeesLoading: boolean
	isEmployeesFetching: boolean
	deviceSearch: string
	primaryDeviceList: TicketContextDeviceDto[]
	locationDeviceList: TicketContextDeviceDto[]
	extraSearchedDevices: TicketContextDeviceDto[]
	isAffectedDevicesFetching: boolean
	isDeviceSearchFetching: boolean
	dispatch: React.Dispatch<TicketCreateFormAction>
	onLocationSearchChange: (value: string) => void
	onEmployeeSearchChange: (value: string) => void
	onSelectAffectedEmployee: (_name: string, nextId: string) => void
	onDeviceSearchChange: (value: string) => void
	onSubmit: (event: React.FormEvent) => Promise<void>
}

/**
 * Paso de diligenciamiento del formulario para la plantilla de ticket seleccionada.
 */
export const TicketCreateFormStep = memo(
	({
		mode,
		canCreateOnBehalf,
		selectedTemplate,
		formData,
		formErrors,
		submitError,
		isSubmitting,
		resolvedContactPhone,
		resolvedLocationId,
		resolvedDeviceId,
		hasThirdPartyEmployee,
		showDeviceSection,
		locationSearch,
		locationOptions,
		isLocationsLoading,
		isLocationsFetching,
		employeeSearch,
		employeeOptions,
		isEmployeesLoading,
		isEmployeesFetching,
		deviceSearch,
		primaryDeviceList,
		locationDeviceList,
		extraSearchedDevices,
		isAffectedDevicesFetching,
		isDeviceSearchFetching,
		dispatch,
		onLocationSearchChange,
		onEmployeeSearchChange,
		onSelectAffectedEmployee,
		onDeviceSearchChange,
		onSubmit
	}: TicketCreateFormStepProps) => {
		return (
			<form id="ticket-create-form" onSubmit={onSubmit} className="space-y-5">
				<div className="border-border bg-muted/30 flex flex-wrap items-center justify-between gap-2 rounded-lg border px-4 py-2.5 text-xs">
					<div className="flex items-center gap-2">
						<Icon
							name="checkCircle2"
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
						<Icon name="arrowLeft" className="h-3.5 w-3.5" aria-hidden="true" />
						Cambiar tipo de solicitud
					</button>
				</div>

				{((selectedTemplate.suggestedManualIds?.length ?? 0) > 0 ||
					(selectedTemplate.suggestedKnownErrorIds?.length ?? 0) > 0) && (
					<div data-tour="ticket-form-suggestions">
						<TicketKnowledgeSuggestions
							suggestedManualIds={selectedTemplate.suggestedManualIds}
							suggestedKnownErrorIds={selectedTemplate.suggestedKnownErrorIds}
						/>
					</div>
				)}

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
											value: event.target.value as TicketPriorityEnum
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

						{mode === 'console' && canCreateOnBehalf && (
							<Combobox
								id="ticket-affected-employee"
								name="affectedEmployeeId"
								label="Empleado afectado (en nombre de)"
								value={formData.affectedEmployeeId}
								options={employeeOptions}
								inputValue={employeeSearch}
								loading={isEmployeesLoading || isEmployeesFetching}
								displayAccessor="name"
								onInputChange={onEmployeeSearchChange}
								onChangeValue={onSelectAffectedEmployee}
							/>
						)}
					</div>
				</div>

				<div
					data-tour="ticket-form-assets"
					className="border-border space-y-4 rounded-xl border border-dashed p-4"
				>
					<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
						<Combobox
							id="ticket-context-location"
							name="locationId"
							label="Ubicación / Sede"
							value={resolvedLocationId}
							options={locationOptions}
							inputValue={locationSearch}
							required={selectedTemplate.requiresLocation}
							error={Boolean(formErrors.locationId)}
							errorMessage={formErrors.locationId}
							loading={isLocationsLoading || isLocationsFetching}
							displayAccessor="name"
							onInputChange={onLocationSearchChange}
							onChangeValue={(_name, value) =>
								dispatch({
									type: 'setField',
									payload: {
										field: 'locationId',
										value: value ?? ''
									}
								})
							}
						/>

						{showDeviceSection && (
							<Input
								id="ticket-device-search"
								name="deviceSearch"
								type="search"
								label="Buscar otro equipo"
								placeholder="Serial, activo o hostname (mín. 3 chars)"
								value={deviceSearch}
								leftIcon={
									isDeviceSearchFetching ? (
										<CircleSpinningIcon width={14} />
									) : (
										<Icon
											name="search"
											className="text-muted-foreground h-4 w-4"
											aria-hidden="true"
										/>
									)
								}
								onChange={event => onDeviceSearchChange(event.target.value)}
							/>
						)}
					</div>

					{showDeviceSection && (
						<div className="space-y-1.5">
							<FloatingSelect
								id="ticket-context-device"
								name="deviceId"
								label="Equipo afectado"
								value={resolvedDeviceId}
								required={selectedTemplate.requiresDevice}
								disabled={isAffectedDevicesFetching}
								onChange={event =>
									dispatch({
										type: 'setField',
										payload: {
											field: 'deviceId',
											value: event.target.value
										}
									})
								}
							>
								<option value="">
									{isAffectedDevicesFetching
										? 'Cargando equipos...'
										: 'Seleccionar equipo...'}
								</option>

								{primaryDeviceList.length > 0 && (
									<optgroup
										label={
											hasThirdPartyEmployee
												? 'Equipos del empleado afectado'
												: 'Mis equipos'
										}
									>
										{primaryDeviceList.map(dev => (
											<option key={dev.id} value={dev.id}>
												{formatContextDeviceLabel(dev)}
											</option>
										))}
									</optgroup>
								)}

								{locationDeviceList.length > 0 && (
									<optgroup label="Equipos en mi ubicación">
										{locationDeviceList.map(dev => (
											<option key={dev.id} value={dev.id}>
												{formatContextDeviceLabel(dev)}
											</option>
										))}
									</optgroup>
								)}

								{extraSearchedDevices.length > 0 && (
									<optgroup label="Resultados de búsqueda">
										{extraSearchedDevices.map(dev => (
											<option key={dev.id} value={dev.id}>
												{formatContextDeviceLabel(dev)}
											</option>
										))}
									</optgroup>
								)}
							</FloatingSelect>

							{formErrors.deviceId && (
								<p role="alert" className="text-destructive text-xs font-medium">
									{formErrors.deviceId}
								</p>
							)}

							{deviceSearch.trim().length > 0 && deviceSearch.trim().length < 3 && (
								<p className="text-muted-foreground text-[11px]">
									Escribe al menos 3 caracteres para buscar por serial, activo o
									hostname.
								</p>
							)}
						</div>
					)}
				</div>

				<TicketDynamicFormFields
					schema={selectedTemplate.formSchema}
					values={formData.customFields}
					errors={formErrors}
					disabled={isSubmitting}
					onChange={(name, value) =>
						dispatch({
							type: 'setCustomField',
							payload: { name, value }
						})
					}
				/>

				{submitError && (
					<div
						role="alert"
						className="border-destructive/40 bg-destructive/10 text-destructive flex items-start gap-2.5 rounded-xl border p-3.5 text-xs font-medium"
					>
						<Icon
							name="alertTriangle"
							className="mt-0.5 h-4 w-4 shrink-0"
							aria-hidden="true"
						/>
						<span>{submitError}</span>
					</div>
				)}
			</form>
		)
	}
)

TicketCreateFormStep.displayName = 'TicketCreateFormStep'

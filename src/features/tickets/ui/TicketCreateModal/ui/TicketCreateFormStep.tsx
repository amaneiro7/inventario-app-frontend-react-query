import { memo } from 'react'
import type { TicketContextDeviceDto } from '@/entities/ticket/domain/ticket.types'
import type { TicketTemplateDto } from '@/entities/ticket/domain/ticketCatalog.types'
import type {
	TicketCreateFormAction,
	TicketCreateFormData
} from '@/entities/ticket/infra/reducers/ticketCreateFormReducer'
import { Icon } from '@/shared/ui/icon/Icon'
import { TicketDynamicFormFields } from '../../TicketDynamicFormFields'
import { TicketKnowledgeSuggestions } from '../../TicketKnowledgeSuggestions'
import type { ModeTicketCreateModal } from '../index'
import { TicketCreateAssetsSection } from './TicketCreateAssetsSection'
import { TicketCreateCoreFields } from './TicketCreateCoreFields'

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
		const hasSuggestions =
			(selectedTemplate.suggestedManualIds?.length ?? 0) > 0 ||
			(selectedTemplate.suggestedKnownErrorIds?.length ?? 0) > 0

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

				{hasSuggestions && (
					<div data-tour="ticket-form-suggestions">
						<TicketKnowledgeSuggestions
							suggestedManualIds={selectedTemplate.suggestedManualIds}
							suggestedKnownErrorIds={selectedTemplate.suggestedKnownErrorIds}
						/>
					</div>
				)}

				<TicketCreateCoreFields
					mode={mode}
					canCreateOnBehalf={canCreateOnBehalf}
					formData={formData}
					formErrors={formErrors}
					resolvedContactPhone={resolvedContactPhone}
					employeeSearch={employeeSearch}
					employeeOptions={employeeOptions}
					isEmployeesLoading={isEmployeesLoading}
					isEmployeesFetching={isEmployeesFetching}
					dispatch={dispatch}
					onEmployeeSearchChange={onEmployeeSearchChange}
					onSelectAffectedEmployee={onSelectAffectedEmployee}
				/>

				<TicketCreateAssetsSection
					selectedTemplate={selectedTemplate}
					formErrors={formErrors}
					resolvedLocationId={resolvedLocationId}
					resolvedDeviceId={resolvedDeviceId}
					hasThirdPartyEmployee={hasThirdPartyEmployee}
					showDeviceSection={showDeviceSection}
					locationSearch={locationSearch}
					locationOptions={locationOptions}
					isLocationsLoading={isLocationsLoading}
					isLocationsFetching={isLocationsFetching}
					deviceSearch={deviceSearch}
					primaryDeviceList={primaryDeviceList}
					locationDeviceList={locationDeviceList}
					extraSearchedDevices={extraSearchedDevices}
					isAffectedDevicesFetching={isAffectedDevicesFetching}
					isDeviceSearchFetching={isDeviceSearchFetching}
					dispatch={dispatch}
					onLocationSearchChange={onLocationSearchChange}
					onDeviceSearchChange={onDeviceSearchChange}
				/>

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

import { memo } from 'react'
import {
	TICKET_PRIORITY_LABELS,
	TicketPriorityEnum
} from '@/entities/ticket/domain/ticket.enums'
import type {
	TicketCreateFormAction,
	TicketCreateFormData
} from '@/entities/ticket/infra/reducers/ticketCreateFormReducer'
import { TicketTitle } from '@/entities/ticket/domain/value-object/TicketTitle'
import { HelpTooltip } from '@/shared/ui/HelpTooltip'
import { Combobox } from '@/shared/ui/Input/Combobox'
import { FloatingSelect } from '@/shared/ui/Input/FloatingSelect'
import { Input } from '@/shared/ui/Input/Input'
import { Textarea } from '@/shared/ui/Input/Textarea'
import type { ModeTicketCreateModal } from '../index'

interface ComboboxOption {
	id: string
	name: string
}

interface TicketCreateCoreFieldsProps {
	mode: ModeTicketCreateModal
	canCreateOnBehalf: boolean
	formData: TicketCreateFormData
	formErrors: Record<string, string>
	resolvedContactPhone: string
	employeeSearch: string
	employeeOptions: ComboboxOption[]
	isEmployeesLoading: boolean
	isEmployeesFetching: boolean
	dispatch: React.Dispatch<TicketCreateFormAction>
	onEmployeeSearchChange: (value: string) => void
	onSelectAffectedEmployee: (_name: string, nextId: string) => void
}

export const TicketCreateCoreFields = memo(
	({
		mode,
		canCreateOnBehalf,
		formData,
		formErrors,
		resolvedContactPhone,
		employeeSearch,
		employeeOptions,
		isEmployeesLoading,
		isEmployeesFetching,
		dispatch,
		onEmployeeSearchChange,
		onSelectAffectedEmployee
	}: TicketCreateCoreFieldsProps) => (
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
	)
)

TicketCreateCoreFields.displayName = 'TicketCreateCoreFields'

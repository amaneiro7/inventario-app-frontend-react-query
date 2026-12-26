import { TicketPriorityEnum } from '../../domain/ticket.enums'
import type { TicketTemplateDto } from '../../domain/ticketCatalog.types'
import { TicketDescription } from '../../domain/value-object/TicketDescription'
import { TicketTitle } from '../../domain/value-object/TicketTitle'
import { buildInitialCustomFields } from '@/features/tickets/ui/TicketDynamicFormFields'

export interface TicketCreateEmployeeDefaults {
	contactPhone?: string
	locationId?: string
	deviceId?: string
}

export interface TicketCreateEmployeeSource {
	phone?: string[] | null
	extension?: string[] | null
	locationId?: string | null
	devices?: Array<{ id: string }> | null
}

export function extractEmployeeTicketDefaults(
	employee?: TicketCreateEmployeeSource | null
): TicketCreateEmployeeDefaults {
	if (!employee) return {}

	const extensions = (employee.extension ?? [])
		.map(ext => String(ext).trim())
		.filter(Boolean)
		.map(ext => `Ext. ${ext}`)
	const phones = (employee.phone ?? []).map(num => String(num).trim()).filter(Boolean)
	const contactParts = [...extensions, ...phones]

	return {
		contactPhone: contactParts.length > 0 ? contactParts.slice(0, 2).join(' / ') : '',
		locationId: employee.locationId ?? '',
		deviceId: employee.devices?.length === 1 ? employee.devices[0].id : ''
	}
}

export interface TicketCreateFormData {
	title: string
	description: string
	contactPhone: string
	locationId: string
	locationDetail: string
	deviceId: string
	affectedEmployeeId: string
	priority: TicketPriorityEnum
	customFields: Record<string, unknown>
}

export type TicketCreateFieldKey = Exclude<keyof TicketCreateFormData, 'customFields'>

export interface TicketCreateFormState {
	selectedAreaId: string
	catalogSearch: string
	selectedTemplate: TicketTemplateDto | null
	selectedAreaName: string
	selectedCategoryName: string
	formData: TicketCreateFormData
	dirty: {
		contactPhone: boolean
		locationId: boolean
		deviceId: boolean
	}
	errors: Record<string, string>
}

export function createInitialTicketFormState(
	defaults: TicketCreateEmployeeDefaults = {}
): TicketCreateFormState {
	return {
		selectedAreaId: '',
		catalogSearch: '',
		selectedTemplate: null,
		selectedAreaName: '',
		selectedCategoryName: '',
		formData: {
			title: '',
			description: '',
			contactPhone: defaults.contactPhone ?? '',
			locationId: defaults.locationId ?? '',
			locationDetail: '',
			deviceId: defaults.deviceId ?? '',
			affectedEmployeeId: '',
			priority: TicketPriorityEnum.MEDIUM,
			customFields: {}
		},
		dirty: {
			contactPhone: false,
			locationId: false,
			deviceId: false
		},
		errors: {}
	}
}

export type TicketCreateFormAction =
	| { type: 'reset'; payload?: TicketCreateEmployeeDefaults }
	| { type: 'selectArea'; payload: string }
	| { type: 'setCatalogSearch'; payload: string }
	| {
			type: 'selectTemplate'
			payload: {
				areaName: string
				categoryName: string
				template: TicketTemplateDto
				defaults?: TicketCreateEmployeeDefaults
			}
	  }
	| { type: 'clearTemplate' }
	| {
			type: 'setField'
			payload: {
				field: TicketCreateFieldKey
				value: string | TicketPriorityEnum
			}
	  }
	| {
			type: 'setCustomField'
			payload: { name: string; value: unknown }
	  }
	| { type: 'setErrors'; payload: Record<string, string> }
	| { type: 'clearAffectedEmployee' }

export function ticketCreateFormReducer(
	state: TicketCreateFormState,
	action: TicketCreateFormAction
): TicketCreateFormState {
	switch (action.type) {
		case 'reset':
			return createInitialTicketFormState(action.payload)

		case 'selectArea':
			return { ...state, selectedAreaId: action.payload }

		case 'setCatalogSearch':
			return { ...state, catalogSearch: action.payload }

		case 'selectTemplate': {
			const { areaName, categoryName, template, defaults } = action.payload
			return {
				...state,
				selectedAreaName: areaName,
				selectedCategoryName: categoryName,
				selectedTemplate: template,
				formData: {
					...state.formData,
					title: '',
					description: '',
					contactPhone: state.dirty.contactPhone
						? state.formData.contactPhone
						: (state.formData.contactPhone || defaults?.contactPhone || ''),
					locationId: state.dirty.locationId
						? state.formData.locationId
						: (state.formData.locationId || defaults?.locationId || ''),
					deviceId: state.dirty.deviceId
						? state.formData.deviceId
						: (state.formData.deviceId ||
							(template.requiresDevice ? (defaults?.deviceId ?? '') : '')),
					priority: template.defaultPriority ?? TicketPriorityEnum.MEDIUM,
					customFields: buildInitialCustomFields(template.formSchema)
				},
				errors: {}
			}
		}

		case 'clearTemplate':
			return {
				...state,
				selectedTemplate: null,
				selectedAreaName: '',
				selectedCategoryName: '',
				errors: {}
			}

		case 'setField': {
			const { field, value } = action.payload
			const nextFormData = {
				...state.formData,
				[field]: value
			} as TicketCreateFormData

			const nextDirty =
				field === 'contactPhone' || field === 'locationId' || field === 'deviceId'
					? { ...state.dirty, [field]: true }
					: field === 'affectedEmployeeId'
						? { contactPhone: false, locationId: false, deviceId: false }
						: state.dirty

			const nextErrors = { ...state.errors }
			if (field === 'title') {
				const text = String(value)
				nextErrors.title =
					text.trim().length === 0
						? ''
						: TicketTitle.isValid(text)
							? ''
							: TicketTitle.invalidMessage(text)
			} else if (field === 'description') {
				const text = String(value)
				nextErrors.description =
					text.trim().length === 0
						? ''
						: TicketDescription.isValid(text)
							? ''
							: TicketDescription.invalidMessage()
			} else if (nextErrors[field]) {
				delete nextErrors[field]
			}

			return {
				...state,
				formData:
					field === 'affectedEmployeeId'
						? {
								...nextFormData,
								contactPhone: '',
								locationId: '',
								deviceId: ''
							}
						: nextFormData,
				dirty: nextDirty,
				errors: nextErrors
			}
		}

		case 'clearAffectedEmployee':
			return {
				...state,
				formData: {
					...state.formData,
					affectedEmployeeId: '',
					contactPhone: '',
					locationId: '',
					deviceId: ''
				},
				dirty: {
					contactPhone: false,
					locationId: false,
					deviceId: false
				}
			}

		case 'setCustomField': {
			const nextErrors = { ...state.errors }
			if (nextErrors[action.payload.name]) {
				delete nextErrors[action.payload.name]
			}
			return {
				...state,
				formData: {
					...state.formData,
					customFields: {
						...state.formData.customFields,
						[action.payload.name]: action.payload.value
					}
				},
				errors: nextErrors
			}
		}

		case 'setErrors':
			return {
				...state,
				errors: action.payload
			}

		default:
			return state
	}
}

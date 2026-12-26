import { TicketPriorityEnum } from '../../domain/ticket.enums'
import type { TicketContextEmployeeDto } from '../../domain/ticket.types'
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
	phone?: string[] | string | null
	extension?: string[] | string | null
	contactPhone?: string | null
	locationId?: string | null
	devices?: Array<{ id: string }> | null
}

function normalizeContactList(value?: string[] | string | null): string[] {
	if (!value) return []
	const list = Array.isArray(value) ? value : [value]
	return list.map(item => String(item).trim()).filter(Boolean)
}

export function extractEmployeeTicketDefaults(
	employee?: TicketCreateEmployeeSource | null
): TicketCreateEmployeeDefaults {
	if (!employee) return {}

	const extensions = normalizeContactList(employee.extension).map(ext =>
		/^ext\.?\s*/i.test(ext) ? ext : `Ext. ${ext}`
	)
	const phones = normalizeContactList(employee.phone)
	const contactParts = [...extensions, ...phones]
	const fallbackContact = employee.contactPhone?.trim() || ''

	return {
		contactPhone: contactParts.length > 0 ? contactParts.slice(0, 2).join(' / ') : fallbackContact,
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
	selectedAffectedEmployee: TicketContextEmployeeDto | null
	formData: TicketCreateFormData
	dirty: {
		contactPhone: boolean
		locationId: boolean
		deviceId: boolean
	}
	errors: Record<string, string>
	submitError: string | null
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
		selectedAffectedEmployee: null,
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
		errors: {},
		submitError: null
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
	| { type: 'setSubmitError'; payload: string | null }
	| { type: 'selectAffectedEmployee'; payload: TicketContextEmployeeDto | null }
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
				errors: {},
				submitError: null
			}
		}

		case 'clearTemplate':
			return {
				...state,
				selectedTemplate: null,
				selectedAreaName: '',
				selectedCategoryName: '',
				errors: {},
				submitError: null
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
				errors: nextErrors,
				submitError: null
			}
		}

		case 'selectAffectedEmployee': {
			const emp = action.payload
			return {
				...state,
				selectedAffectedEmployee: emp,
				formData: {
					...state.formData,
					affectedEmployeeId: emp?.id ?? '',
					contactPhone: '',
					locationId: '',
					deviceId: ''
				},
				dirty: {
					contactPhone: false,
					locationId: false,
					deviceId: false
				},
				submitError: null
			}
		}

		case 'clearAffectedEmployee':
			return {
				...state,
				selectedAffectedEmployee: null,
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
				},
				submitError: null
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
				errors: nextErrors,
				submitError: null
			}
		}

		case 'setErrors':
			return {
				...state,
				errors: action.payload
			}

		case 'setSubmitError':
			return {
				...state,
				submitError: action.payload
			}

		default:
			return state
	}
}

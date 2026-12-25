import {
	type SoftwareProfileFormItem,
	type SoftwareProfileFormValues
} from '../../domain/softwareProfile.types'
import { SoftwareProfileItems } from '../../domain/value-object/SoftwareProfileItems'
import { SoftwareProfileName } from '../../domain/value-object/SoftwareProfileName'

export type DefaultSoftwareProfile = SoftwareProfileFormValues & {
	updatedAt?: string
	[key: string]: unknown
}

export interface SoftwareProfileErrors extends Record<string, string> {
	name: string
	items: string
}

interface SoftwareProfileRequired extends Record<string, boolean> {
	name: boolean
	items: boolean
}

interface SoftwareProfileDisabled extends Record<string, boolean> {
	name: boolean
}

export interface SoftwareProfileFormState {
	formData: DefaultSoftwareProfile
	errors: SoftwareProfileErrors
	required: SoftwareProfileRequired
	disabled: SoftwareProfileDisabled
}

export const EMPTY_SOFTWARE_PROFILE_ITEM: SoftwareProfileFormItem = {
	softwareId: '',
	defaultLicenseId: '',
	isRequired: true,
	notes: ''
}

export const initialSoftwareProfileState: SoftwareProfileFormState = {
	formData: {
		id: undefined,
		name: '',
		description: '',
		isBaseDefault: false,
		isActive: true,
		cargoIds: [],
		categoryIds: [],
		items: [{ ...EMPTY_SOFTWARE_PROFILE_ITEM }],
		version: 0,
		updatedAt: undefined
	},
	errors: {
		name: '',
		items: ''
	},
	required: {
		name: true,
		items: true
	},
	disabled: {
		name: false
	}
}

export type SoftwareProfileFormAction =
	| { type: 'init'; payload: { formData: DefaultSoftwareProfile } }
	| { type: 'reset'; payload: { formData: DefaultSoftwareProfile } }
	| { type: 'name'; payload: { value: string } }
	| { type: 'description'; payload: { value: string } }
	| { type: 'isBaseDefault'; payload: { value: boolean } }
	| { type: 'isActive'; payload: { value: boolean } }
	| { type: 'toggleCargo'; payload: { value: string } }
	| { type: 'toggleCategory'; payload: { value: string } }
	| { type: 'addItem'; payload: { value?: Partial<SoftwareProfileFormItem> } }
	| { type: 'removeItem'; payload: { value: number } }
	| {
			type: 'updateItem'
			payload: { value: { index: number; patch: Partial<SoftwareProfileFormItem> } }
	  }

function validateItemsError(items: SoftwareProfileFormItem[]): string {
	return SoftwareProfileItems.validate(items) ?? ''
}

function toggleId(list: string[], id: string): string[] {
	const next = new Set(list)
	if (next.has(id)) {
		next.delete(id)
	} else {
		next.add(id)
	}
	return Array.from(next)
}

export const softwareProfileFormReducer = (
	state: SoftwareProfileFormState,
	action: SoftwareProfileFormAction
): SoftwareProfileFormState => {
	switch (action.type) {
		case 'init':
		case 'reset': {
			const incoming = action.payload.formData
			const items =
				incoming.items && incoming.items.length > 0
					? incoming.items
					: [{ ...EMPTY_SOFTWARE_PROFILE_ITEM }]
			return {
				...state,
				formData: {
					...incoming,
					items
				},
				errors: { ...initialSoftwareProfileState.errors }
			}
		}
		case 'name': {
			const name = action.payload.value
			return {
				...state,
				formData: { ...state.formData, name },
				errors: {
					...state.errors,
					name: SoftwareProfileName.isValid(name)
						? ''
						: SoftwareProfileName.invalidMessage(name)
				}
			}
		}
		case 'description':
			return {
				...state,
				formData: { ...state.formData, description: action.payload.value }
			}
		case 'isBaseDefault':
			return {
				...state,
				formData: { ...state.formData, isBaseDefault: action.payload.value }
			}
		case 'isActive':
			return {
				...state,
				formData: { ...state.formData, isActive: action.payload.value }
			}
		case 'toggleCargo':
			return {
				...state,
				formData: {
					...state.formData,
					cargoIds: toggleId(state.formData.cargoIds, action.payload.value)
				}
			}
		case 'toggleCategory':
			return {
				...state,
				formData: {
					...state.formData,
					categoryIds: toggleId(state.formData.categoryIds, action.payload.value)
				}
			}
		case 'addItem': {
			const nextItems = [
				...state.formData.items,
				{ ...EMPTY_SOFTWARE_PROFILE_ITEM, ...(action.payload?.value ?? {}) }
			]
			return {
				...state,
				formData: { ...state.formData, items: nextItems },
				errors: {
					...state.errors,
					items: validateItemsError(nextItems)
				}
			}
		}
		case 'removeItem': {
			const filtered = state.formData.items.filter((_, idx) => idx !== action.payload.value)
			const nextItems =
				filtered.length > 0 ? filtered : [{ ...EMPTY_SOFTWARE_PROFILE_ITEM }]
			return {
				...state,
				formData: { ...state.formData, items: nextItems },
				errors: {
					...state.errors,
					items: validateItemsError(nextItems)
				}
			}
		}
		case 'updateItem': {
			const { index, patch } = action.payload.value
			const nextItems = state.formData.items.map((item, idx) =>
				idx === index ? { ...item, ...patch } : item
			)
			return {
				...state,
				formData: { ...state.formData, items: nextItems },
				errors: {
					...state.errors,
					items: validateItemsError(nextItems)
				}
			}
		}
		default:
			return state
	}
}

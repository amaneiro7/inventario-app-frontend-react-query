import {
	type KnownErrorFormValues,
	type KnownErrorSeverity,
	type KnownErrorStatus
} from '../../domain/knowledgeBase.types'
import { KnownError } from '../../domain/entity/KnownError'
import { KnownErrorCode } from '../../domain/value-object/KnownErrorCode'
import { KnownErrorOccurrenceCount } from '../../domain/value-object/KnownErrorOccurrenceCount'
import { KnownErrorResolutionSteps } from '../../domain/value-object/KnownErrorResolutionSteps'
import { KnownErrorSymptoms } from '../../domain/value-object/KnownErrorSymptoms'
import { KnownErrorTitle } from '../../domain/value-object/KnownErrorTitle'

export type DefaultKnownError = KnownErrorFormValues & {
	updatedAt?: string
	[key: string]: unknown
}

export interface KnownErrorErrors extends Record<string, string> {
	code: string
	technicalCode: string
	title: string
	symptoms: string
	resolutionSteps: string
	occurrenceCount: string
}

interface KnownErrorRequired extends Record<string, boolean> {
	code: boolean
	title: boolean
	symptoms: boolean
	resolutionSteps: boolean
}

interface KnownErrorDisabled extends Record<string, boolean> {
	code: boolean
}

export interface KnownErrorFormState {
	formData: DefaultKnownError
	errors: KnownErrorErrors
	required: KnownErrorRequired
	disabled: KnownErrorDisabled
}

export const initialKnownErrorState: KnownErrorFormState = {
	formData: {
		id: undefined,
		code: '',
		technicalCode: '',
		title: '',
		symptoms: '',
		rootCause: '',
		resolutionSteps: '',
		workaround: '',
		severity: 'MEDIUM',
		status: 'DRAFT',
		occurrenceCount: '0',
		categoryIds: [],
		modelIds: [],
		softwareIds: [],
		operatingSystemFamilyIds: [],
		updatedAt: undefined
	},
	errors: {
		code: '',
		technicalCode: '',
		title: '',
		symptoms: '',
		resolutionSteps: '',
		occurrenceCount: ''
	},
	required: {
		code: true,
		title: true,
		symptoms: true,
		resolutionSteps: true
	},
	disabled: {
		code: false
	}
}

export type KnownErrorScopeValue = Pick<
	DefaultKnownError,
	'categoryIds' | 'modelIds' | 'softwareIds' | 'operatingSystemFamilyIds'
>

export type KnownErrorFormAction =
	| { type: 'init'; payload: { formData: DefaultKnownError } }
	| { type: 'reset'; payload: { formData: DefaultKnownError } }
	| { type: 'code'; payload: { value: string } }
	| { type: 'technicalCode'; payload: { value: string } }
	| { type: 'title'; payload: { value: string } }
	| { type: 'symptoms'; payload: { value: string } }
	| { type: 'rootCause'; payload: { value: string } }
	| { type: 'resolutionSteps'; payload: { value: string } }
	| { type: 'workaround'; payload: { value: string } }
	| { type: 'severity'; payload: { value: KnownErrorSeverity } }
	| { type: 'status'; payload: { value: KnownErrorStatus } }
	| { type: 'occurrenceCount'; payload: { value: string } }
	| { type: 'scope'; payload: { value: KnownErrorScopeValue } }

export const knownErrorFormReducer = (
	state: KnownErrorFormState,
	action: KnownErrorFormAction
): KnownErrorFormState => {
	switch (action.type) {
		case 'init':
		case 'reset':
			return {
				...state,
				formData: { ...action.payload.formData },
				errors: { ...initialKnownErrorState.errors }
			}
		case 'code': {
			const code = action.payload.value
			return {
				...state,
				formData: { ...state.formData, code },
				errors: {
					...state.errors,
					code: KnownErrorCode.isValid(code) ? '' : KnownErrorCode.invalidMessage()
				}
			}
		}
		case 'technicalCode': {
			const technicalCode = action.payload.value
			return {
				...state,
				formData: { ...state.formData, technicalCode },
				errors: {
					...state.errors,
					technicalCode:
						technicalCode.trim().length > KnownError.TECHNICAL_CODE_MAX_LENGTH
							? `El código técnico no puede superar los ${KnownError.TECHNICAL_CODE_MAX_LENGTH} caracteres.`
							: ''
				}
			}
		}
		case 'title': {
			const title = action.payload.value
			return {
				...state,
				formData: { ...state.formData, title },
				errors: {
					...state.errors,
					title: KnownErrorTitle.isValid(title) ? '' : KnownErrorTitle.invalidMessage()
				}
			}
		}
		case 'symptoms': {
			const symptoms = action.payload.value
			return {
				...state,
				formData: { ...state.formData, symptoms },
				errors: {
					...state.errors,
					symptoms: KnownErrorSymptoms.isValid(symptoms)
						? ''
						: KnownErrorSymptoms.invalidMessage()
				}
			}
		}
		case 'rootCause':
			return {
				...state,
				formData: { ...state.formData, rootCause: action.payload.value }
			}
		case 'resolutionSteps': {
			const resolutionSteps = action.payload.value
			return {
				...state,
				formData: { ...state.formData, resolutionSteps },
				errors: {
					...state.errors,
					resolutionSteps: KnownErrorResolutionSteps.isValid(resolutionSteps)
						? ''
						: KnownErrorResolutionSteps.invalidMessage()
				}
			}
		}
		case 'workaround':
			return {
				...state,
				formData: { ...state.formData, workaround: action.payload.value }
			}
		case 'severity':
			return {
				...state,
				formData: { ...state.formData, severity: action.payload.value }
			}
		case 'status':
			return {
				...state,
				formData: { ...state.formData, status: action.payload.value }
			}
		case 'occurrenceCount': {
			const occurrenceCount = action.payload.value
			return {
				...state,
				formData: { ...state.formData, occurrenceCount },
				errors: {
					...state.errors,
					occurrenceCount: KnownErrorOccurrenceCount.validate(occurrenceCount) ?? ''
				}
			}
		}
		case 'scope':
			return {
				...state,
				formData: {
					...state.formData,
					...action.payload.value
				}
			}
		default:
			return state
	}
}

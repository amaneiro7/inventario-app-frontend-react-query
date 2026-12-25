import {
	type ManualFormat,
	type ManualFormValues,
	type ManualStatus,
	type ManualType
} from '../../domain/knowledgeBase.types'
import { ManualDocumentVersion } from '../../domain/value-object/ManualDocumentVersion'
import { ManualSlug } from '../../domain/value-object/ManualSlug'
import { ManualSummary } from '../../domain/value-object/ManualSummary'
import { ManualTitle } from '../../domain/value-object/ManualTitle'

export type DefaultManual = Omit<ManualFormValues, 'file'> & {
	selectedFileName: string
	updatedAt?: string
	[key: string]: unknown
}

export interface ManualErrors extends Record<string, string> {
	title: string
	slug: string
	summary: string
	documentVersion: string
}

interface ManualRequired extends Record<string, boolean> {
	title: boolean
}

interface ManualDisabled extends Record<string, boolean> {
	title: boolean
}

export interface ManualFormState {
	formData: DefaultManual
	errors: ManualErrors
	required: ManualRequired
	disabled: ManualDisabled
}

export const initialManualState: ManualFormState = {
	formData: {
		id: undefined,
		title: '',
		slug: '',
		summary: '',
		manualType: 'USER_GUIDE',
		format: 'MARKDOWN',
		content: '',
		documentVersion: '1.0',
		status: 'DRAFT',
		removeFile: false,
		hasExistingFile: false,
		existingFileName: null,
		selectedFileName: '',
		categoryIds: [],
		modelIds: [],
		softwareIds: [],
		operatingSystemFamilyIds: [],
		updatedAt: undefined
	},
	errors: {
		title: '',
		slug: '',
		summary: '',
		documentVersion: ''
	},
	required: {
		title: true
	},
	disabled: {
		title: false
	}
}

export type ManualScopeValue = Pick<
	DefaultManual,
	'categoryIds' | 'modelIds' | 'softwareIds' | 'operatingSystemFamilyIds'
>

export type ManualTemplatePayload = {
	title: string
	summary: string
	content: string
}

export type ManualFormAction =
	| { type: 'init'; payload: { formData: DefaultManual } }
	| { type: 'reset'; payload: { formData: DefaultManual } }
	| { type: 'title'; payload: { value: string } }
	| { type: 'slug'; payload: { value: string } }
	| { type: 'summary'; payload: { value: string } }
	| { type: 'manualType'; payload: { value: ManualType } }
	| { type: 'format'; payload: { value: ManualFormat } }
	| { type: 'content'; payload: { value: string } }
	| { type: 'documentVersion'; payload: { value: string } }
	| { type: 'status'; payload: { value: ManualStatus } }
	| { type: 'removeFile'; payload: { value: boolean } }
	| { type: 'selectedFileName'; payload: { value: string } }
	| { type: 'scope'; payload: { value: ManualScopeValue } }
	| { type: 'applyTemplate'; payload: { value: ManualTemplatePayload } }

export const manualFormReducer = (
	state: ManualFormState,
	action: ManualFormAction
): ManualFormState => {
	switch (action.type) {
		case 'init':
		case 'reset':
			return {
				...state,
				formData: {
					...action.payload.formData,
					selectedFileName: ''
				},
				errors: { ...initialManualState.errors }
			}
		case 'title': {
			const title = action.payload.value
			return {
				...state,
				formData: { ...state.formData, title },
				errors: {
					...state.errors,
					title: ManualTitle.isValid(title) ? '' : ManualTitle.invalidMessage(title)
				}
			}
		}
		case 'slug': {
			const slug = action.payload.value
			return {
				...state,
				formData: { ...state.formData, slug },
				errors: {
					...state.errors,
					slug: ManualSlug.validate(slug) ?? ''
				}
			}
		}
		case 'summary': {
			const summary = action.payload.value
			return {
				...state,
				formData: { ...state.formData, summary },
				errors: {
					...state.errors,
					summary: ManualSummary.validate(summary) ?? ''
				}
			}
		}
		case 'manualType':
			return {
				...state,
				formData: { ...state.formData, manualType: action.payload.value }
			}
		case 'format':
			return {
				...state,
				formData: { ...state.formData, format: action.payload.value }
			}
		case 'content':
			return {
				...state,
				formData: { ...state.formData, content: action.payload.value }
			}
		case 'documentVersion': {
			const documentVersion = action.payload.value
			return {
				...state,
				formData: { ...state.formData, documentVersion },
				errors: {
					...state.errors,
					documentVersion: ManualDocumentVersion.validate(documentVersion) ?? ''
				}
			}
		}
		case 'status':
			return {
				...state,
				formData: { ...state.formData, status: action.payload.value }
			}
		case 'removeFile':
			return {
				...state,
				formData: { ...state.formData, removeFile: action.payload.value }
			}
		case 'selectedFileName':
			return {
				...state,
				formData: {
					...state.formData,
					selectedFileName: action.payload.value,
					removeFile: action.payload.value ? false : state.formData.removeFile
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
		case 'applyTemplate':
			return {
				...state,
				formData: {
					...state.formData,
					title: action.payload.value.title,
					summary: action.payload.value.summary,
					content: action.payload.value.content,
					manualType: 'USER_GUIDE',
					format: 'MARKDOWN'
				},
				errors: {
					...state.errors,
					title: ManualTitle.isValid(action.payload.value.title)
						? ''
						: ManualTitle.invalidMessage(action.payload.value.title),
					summary: ManualSummary.validate(action.payload.value.summary) ?? ''
				}
			}
		default:
			return state
	}
}

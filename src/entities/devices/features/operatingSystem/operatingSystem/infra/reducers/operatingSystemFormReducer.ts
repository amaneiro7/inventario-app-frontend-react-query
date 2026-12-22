import type { OperatingSystemDto } from '../../domain/dto/OperatingSystem.dto'
import { OperatingSystemBuildNumber } from '../../domain/value-object/OperatingSystemBuildNumber'
import { OperatingSystemName } from '../../domain/value-object/OperatingSystemName'
import { OperatingSystemVersion } from '../../domain/value-object/OperatingSystemVersion'

export interface DefaultOperatingSystem {
	id?: OperatingSystemDto['id']
	name: OperatingSystemDto['name']
	buildNumber: OperatingSystemDto['buildNumber']
	version: OperatingSystemDto['version']
	operatingSystemFamilyId: OperatingSystemDto['operatingSystemFamilyId']
	updatedAt?: string
}

export interface OperatingSystemsErrors extends Record<string, string> {
	name: string
	buildNumber: string
	version: string
	operatingSystemFamilyId: string
}

interface OperatingSystemsRequired extends Record<string, boolean> {
	name: boolean
	buildNumber: boolean
	version: boolean
	operatingSystemFamilyId: boolean
}

interface OperatingSystemsDisabled extends Record<string, boolean> {
	name: boolean
	buildNumber: boolean
	version: boolean
	operatingSystemFamilyId: boolean
}

interface State {
	formData: DefaultOperatingSystem
	errors: OperatingSystemsErrors
	required: OperatingSystemsRequired
	disabled: OperatingSystemsDisabled
}

export const initialOperatingSystemState: State = {
	formData: {
		id: undefined,
		name: '',
		buildNumber: '',
		version: '',
		operatingSystemFamilyId: '',
		updatedAt: undefined
	},
	errors: {
		name: '',
		buildNumber: '',
		version: '',
		operatingSystemFamilyId: ''
	},
	disabled: {
		name: false,
		buildNumber: false,
		version: false,
		operatingSystemFamilyId: false
	},
	required: {
		name: true,
		buildNumber: false,
		version: false,
		operatingSystemFamilyId: true
	}
}

export type Action =
	| { type: 'init'; payload: { formData: DefaultOperatingSystem } }
	| { type: 'reset'; payload: { formData: DefaultOperatingSystem } }
	| { type: 'name'; payload: { value: DefaultOperatingSystem['name'] } }
	| { type: 'buildNumber'; payload: { value: DefaultOperatingSystem['buildNumber'] } }
	| { type: 'version'; payload: { value: DefaultOperatingSystem['version'] } }
	| {
			type: 'operatingSystemFamilyId'
			payload: { value: DefaultOperatingSystem['operatingSystemFamilyId'] }
	  }

export const OperatingSystemFormReducer = (state: State, action: Action): State => {
	switch (action.type) {
		case 'init':
		case 'reset':
			return {
				...state,
				formData: { ...action.payload.formData },
				errors: { ...initialOperatingSystemState.errors }
			}
		case 'name': {
			const name = action.payload.value
			return {
				...state,
				formData: { ...state.formData, name },
				errors: {
					...state.errors,
					name: OperatingSystemName.isValid(name)
						? ''
						: OperatingSystemName.invalidMessage(name)
				}
			}
		}
		case 'buildNumber': {
			const buildNumber = action.payload.value
			return {
				...state,
				formData: { ...state.formData, buildNumber },
				errors: {
					...state.errors,
					buildNumber: OperatingSystemBuildNumber.isValid(buildNumber)
						? ''
						: OperatingSystemBuildNumber.invalidMessage(buildNumber)
				}
			}
		}
		case 'version': {
			const version = action.payload.value
			return {
				...state,
				formData: { ...state.formData, version },
				errors: {
					...state.errors,
					version: OperatingSystemVersion.isValid(version)
						? ''
						: OperatingSystemVersion.invalidMessage(version)
				}
			}
		}
		case 'operatingSystemFamilyId': {
			const operatingSystemFamilyId = action.payload.value
			return {
				...state,
				formData: { ...state.formData, operatingSystemFamilyId },
				errors: {
					...state.errors,
					operatingSystemFamilyId: operatingSystemFamilyId?.trim()
						? ''
						: 'La familia del sistema operativo es obligatoria.'
				}
			}
		}
		default:
			return state
	}
}

import { type AccessPolicyParams } from '../../domain/dto/AccessPolicy.dto'
import { AccessPolicyPriority } from '../../domain/value-object/AccessPolicyPriority'
import { AccessPolicyName } from '../../domain/value-object/AceessPolicyName'

export type DefaultAccessPolicy = AccessPolicyParams & {
	updatedAt?: string
}

export interface AccessPolicyErrors extends Record<string, string> {
	name: string
	priority: string
}

interface AccessPolicyRequired extends Record<string, boolean> {
	name: boolean
	priority: boolean
}
interface AccessPolicyDisabled extends Record<string, boolean> {
	name: boolean
	priority: boolean
}

interface State {
	formData: DefaultAccessPolicy
	errors: AccessPolicyErrors
	required: AccessPolicyRequired
	disabled: AccessPolicyDisabled
}

/**
 * Estado inicial del reducer del formulario de `AccessPolicy`.
 * @type {State}
 */
export const initialAccessPolicyState: State = {
	formData: {
		id: undefined,
		name: '',
		roleId: '',
		cargoId: '',
		unidadId: '',
		permissionGroupIds: [],
		priority: 1,
		allowedCategoryIds: null,
		version: undefined,
		updatedAt: undefined
	},
	errors: {
		name: '',
		priority: ''
	},
	required: {
		name: true,
		priority: true
	},
	disabled: {
		name: false,
		priority: false
	}
}

/**
 * @typedef {(
 *   { type: 'init'; payload: { formData: AccessPolicyParams } } |
 *   { type: 'reset'; payload: { formData: AccessPolicyParams } } |
 *	 { type: 'name'; payload: { value: AccessPolicyParams['name'] } } |
 *	 { type: 'cargoId'; payload: { value: AccessPolicyParams['cargoId'] } } |
 *	 { type: 'departamentoId'; payload: { value: AccessPolicyParams['departamentoId'] } } |
 *   { type: 'addPermissionGroup'; payload: { value: string } } |
 *   { type: 'removePermissionGroup'; payload: { value: string } } |
 *	 { type: 'priority'; payload: { value: AccessPolicyParams['priority'] } }
 * )} Action
 * @description Tipos de acciones que puede manejar el reducer del formulario de `AccessPolicy`.
 */
export type Action =
	| { type: 'init'; payload: { formData: AccessPolicyParams } }
	| { type: 'reset'; payload: { formData: AccessPolicyParams } }
	| { type: 'name'; payload: { value: AccessPolicyParams['name'] } }
	| { type: 'roleId'; payload: { value: AccessPolicyParams['roleId'] } }
	| { type: 'cargoId'; payload: { value: AccessPolicyParams['cargoId'] } }
	| { type: 'unidadId'; payload: { value: AccessPolicyParams['unidadId'] } }
	| { type: 'priority'; payload: { value: AccessPolicyParams['priority'] } }
	| { type: 'addPermissionGroup'; payload: { value: string } }
	| { type: 'removePermissionGroup'; payload: { value: string } }
	| { type: 'allowedCategoryIds'; payload: { value: string[] | null } }
	| { type: 'addCategory'; payload: { value: string } }
	| { type: 'removeCategory'; payload: { value: string } }

/**
 * `AccessPolicyFormReducer`
 * @function
 * @description Reducer para gestionar el estado del formulario de `AccessPolicy`.
 * Maneja diferentes acciones para inicializar, resetear, actualizar campos y gestionar categorías.
 * @param {State} state - El estado actual del reducer.
 * @param {Action} action - La acción a despachar.
 * @returns {State} El nuevo estado después de aplicar la acción.
 */
export const accessPolicyFormReducer = (state: State, action: Action): State => {
	switch (action.type) {
		case 'init':
		case 'reset': {
			return {
				...state,
				formData: { ...action.payload.formData },
				errors: { ...initialAccessPolicyState.errors }
			}
		}
		case 'name': {
			const name = action.payload.value
			return {
				...state,
				formData: { ...state.formData, name },
				errors: {
					...state.errors,
					name: AccessPolicyName.isValid(name)
						? ''
						: AccessPolicyName.invalidMessage(name)
				}
			}
		}
		case 'priority': {
			const priority = action.payload.value
			return {
				...state,
				formData: { ...state.formData, priority },
				errors: {
					...state.errors,
					priority: AccessPolicyPriority.isValid(priority)
						? ''
						: AccessPolicyPriority.invalidMessage(priority)
				}
			}
		}
		case 'cargoId': {
			const cargoId = action.payload.value
			return {
				...state,
				formData: { ...state.formData, cargoId }
			}
		}
		case 'roleId': {
			const roleId = action.payload.value
			return {
				...state,
				formData: { ...state.formData, roleId }
			}
		}
		case 'unidadId': {
			const unidadId = action.payload.value
			return {
				...state,
				formData: { ...state.formData, unidadId }
			}
		}
		case 'addPermissionGroup': {
			const permissionsGroups = action.payload.value
			return {
				...state,
				formData: {
					...state.formData,
					permissionGroupIds: [...state.formData.permissionGroupIds, permissionsGroups]
				}
			}
		}
		case 'removePermissionGroup': {
			const permissionsGroups = action.payload.value
			return {
				...state,
				formData: {
					...state.formData,
					permissionGroupIds: state.formData.permissionGroupIds.filter(
						c => c !== permissionsGroups
					)
				}
			}
		}
		case 'allowedCategoryIds': {
			return {
				...state,
				formData: {
					...state.formData,
					allowedCategoryIds: action.payload.value
				}
			}
		}
		case 'addCategory': {
			const categoryId = action.payload.value
			const current = state.formData.allowedCategoryIds ?? []
			if (current.includes(categoryId)) return state
			return {
				...state,
				formData: {
					...state.formData,
					allowedCategoryIds: [...current, categoryId]
				}
			}
		}
		case 'removeCategory': {
			const categoryId = action.payload.value
			const current = state.formData.allowedCategoryIds ?? []
			return {
				...state,
				formData: {
					...state.formData,
					allowedCategoryIds: current.filter(c => c !== categoryId)
				}
			}
		}
		default:
			return state
	}
}
